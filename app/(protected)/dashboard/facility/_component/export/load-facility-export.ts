import type { FacilityFilters } from '../../../../../../api/facility.api';
import { facilityService } from '../../../../../../lib/features/facility/facility.service';
import type { FacilityInRowType } from '../../../../../../lib/features/facility/types/facility.type';

export class IncompleteFacilityExportError extends Error {
  constructor() {
    super(
      'Danh sách cơ sở chưa đầy đủ hoặc đã thay đổi. Vui lòng tìm kiếm và thử lại.',
    );
  }
}

export async function loadFacilityExport({
  scope,
  batchId,
  accountId,
  appliedFilters,
}: {
  scope: 'mine' | 'all';
  batchId: string;
  accountId: string;
  appliedFilters: FacilityFilters;
}): Promise<FacilityInRowType[]> {
  const facilities = new Map<string, FacilityInRowType>();
  let totalItems: number | undefined;
  let readCount = 0;
  for (
    let page = 1;
    totalItems === undefined || readCount < totalItems;
    page++
  ) {
    const params = { ...appliedFilters, batchId, page, pageSize: 500 };
    const data = await (scope === 'mine'
      ? facilityService.getMyFacilityList({ ...params, accountId })
      : facilityService.getAllFacilityList(params));
    if (totalItems !== undefined && data.totalItems !== totalItems) {
      throw new IncompleteFacilityExportError();
    }
    totalItems = data.totalItems;
    if (data.facilityList.length === 0) break;
    readCount += data.facilityList.length;
    for (const facility of data.facilityList)
      facilities.set(facility.id, facility);
  }
  if (facilities.size !== totalItems) throw new IncompleteFacilityExportError();
  return [...facilities.values()];
}
