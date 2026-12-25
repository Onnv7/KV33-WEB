import { reportApi } from './report.api';
import type { Report, ReportFilter } from './types/report.types';

export class IncompleteReportListError extends Error {
  constructor() {
    super(
      'Danh sách chưa đầy đủ hoặc đã thay đổi. Vui lòng tải lại và thử lại.',
    );
  }
}

async function allReports(filters: ReportFilter) {
  const rows = new Map<string, Report>();
  let totalItems: number | undefined;
  let totalPages = 1;
  let pageSize = 100;

  for (let page = 1; page <= totalPages; page++) {
    const data = await reportApi.list({ ...filters, page, pageSize });
    if (page === 1) {
      totalItems = data.totalItems;
      totalPages = data.totalPages;
      pageSize = data.pageSize;
    }
    if (
      !Number.isSafeInteger(data.totalItems) ||
      data.totalItems < 0 ||
      !Number.isSafeInteger(pageSize) ||
      pageSize < 1 ||
      data.totalItems !== totalItems ||
      data.totalPages !== totalPages ||
      data.pageSize !== pageSize ||
      data.page !== page ||
      (data.totalItems === 0
        ? totalPages !== 0 && totalPages !== 1
        : totalPages !== Math.ceil(data.totalItems / pageSize)) ||
      data.items.length !==
        Math.min(pageSize, Math.max(0, data.totalItems - rows.size))
    ) {
      throw new IncompleteReportListError();
    }

    for (const row of data.items) {
      if (rows.has(row.id)) throw new IncompleteReportListError();
      rows.set(row.id, row);
    }
  }
  if (rows.size !== totalItems) throw new IncompleteReportListError();
  return [...rows.values()];
}

export const reportService = { ...reportApi, allReports };
