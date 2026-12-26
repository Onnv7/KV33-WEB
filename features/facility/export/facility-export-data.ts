import type { FacilityInRowType } from '@/features/facility/types/facility.types';
import {
  customValueText,
  editableColumns,
} from '@/features/table-column/custom-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import {
  approvalStatusMap,
  facilityAppendixMap,
  facilityRecordStatusMap,
  facilityStatusMap,
  ownerTypeMap,
} from '@/shared/constants/enum.constant';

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
  layout?: TableColumn[],
): (string | number)[][] {
  const customColumns = layout ? editableColumns(layout) : [];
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
    ...customColumns.map((column) => {
      const value = facility.customValues?.[column.id];
      if (column.type === 'NUMBER' && typeof value === 'number') {
        return value;
      }
      return customValueText(column, value);
    }),
  ]);
}

export function buildFacilityTsv(
  rows: (string | number)[][],
  layout?: TableColumn[],
): string {
  const customColumns = layout ? editableColumns(layout) : [];
  const headers = [
    ...facilityExportHeaders,
    ...customColumns.map((column) => column.label),
  ];
  return [headers, ...rows]
    .map((row) =>
      row.map((value) => String(value).replace(/[\t\r\n]+/g, ' ')).join('\t'),
    )
    .join('\n');
}
