import type { FacilityInRowType } from '../../../../../../lib/features/facility/types/facility.type';
import {
  approvalStatusMap,
  facilityAppendixMap,
  facilityRecordStatusMap,
  facilityStatusMap,
  ownerTypeMap,
} from '../../../../../../lib/constant/enum.constant';

export const facilityExportHeaders = [
  'STT',
  'Tên cơ sở',
  'Trạng thái cơ sở',
  'Trạng thái hồ sơ',
  'Loại chủ sở hữu',
  'Mã hồ sơ PC07',
  'Mã trung tâm chỉ huy',
  'Số nhà/đường',
  'Khu phố',
  'Phường/xã',
  'Năm thành lập',
  'Lĩnh vực',
  'Ngành nghề',
  'Phân loại',
  'Thẩm duyệt/nghiệm thu',
  'Số tầng',
  'Diện tích',
  'Khối tích',
  'Cán bộ quản lý',
];

export function buildFacilityExportRows(
  facilities: FacilityInRowType[],
): (string | number)[][] {
  return facilities.map((facility, index) => [
    index + 1,
    facility.name ?? '',
    facilityStatusMap[facility.facilityStatus] ?? '',
    facilityRecordStatusMap[facility.facilityRecordStatus] ?? '',
    ownerTypeMap[facility.ownerType] ?? '',
    String(facility.pc07RecordCode ?? ''),
    String(facility.commandCenter?.code ?? ''),
    facility.streetName ?? '',
    facility.neighborhood ?? '',
    facility.ward ?? '',
    facility.establishedYear ?? '',
    facility.field?.name ?? '',
    facility.industry?.name ?? '',
    (facility.facilityAppendixList ?? [])
      .map((appendix) => facilityAppendixMap[appendix] ?? '')
      .join(', '),
    approvalStatusMap[facility.fireSafetyApprovalStatus] ?? '',
    facility.facilityScale?.numberOfFloors ?? '',
    facility.facilityScale?.totalArea ?? '',
    facility.facilityScale?.volume ?? '',
    facility.managementOfficer ?? '',
  ]);
}

export function buildFacilityTsv(rows: (string | number)[][]): string {
  return [facilityExportHeaders, ...rows]
    .map((row) =>
      row.map((value) => String(value).replace(/[\t\r\n]+/g, ' ')).join('\t'),
    )
    .join('\n');
}
