import {
  inspectionService,
  type ScheduleListOptions,
} from './inspection.service';

export class IncompleteListError extends Error {
  constructor() {
    super(
      'Danh sách chưa đầy đủ hoặc đã thay đổi. Vui lòng tải lại và thử lại.',
    );
  }
}

async function loadPages<T extends { id: string }>(
  fetchPage: (
    page: number,
    pageSize: number,
  ) => Promise<{ facilityList: T[]; totalItems: number }>,
) {
  const rows = new Map<string, T>();
  let total: number | undefined;
  for (let page = 1; total === undefined || rows.size < total; page++) {
    const data = await fetchPage(page, 100);
    total ??= data.totalItems;
    if (
      !Number.isSafeInteger(total) ||
      total < 0 ||
      total !== data.totalItems ||
      (!data.facilityList.length && rows.size < total)
    ) {
      throw new IncompleteListError();
    }
    for (const row of data.facilityList) {
      if (rows.has(row.id) || rows.size >= total)
        throw new IncompleteListError();
      rows.set(row.id, row);
    }
  }
  return [...rows.values()];
}

export type ScheduleFilters = Omit<ScheduleListOptions, 'page' | 'pageSize'>;

export function loadSchedules(filters: ScheduleFilters) {
  return loadPages((page, pageSize) =>
    inspectionService.listSchedules({ ...filters, page, pageSize }),
  );
}

export function loadBatchFacilities(batchId: string, officerId?: string) {
  return loadPages((page, pageSize) =>
    inspectionService.listFacilities({ batchId, page, pageSize }, officerId),
  );
}
