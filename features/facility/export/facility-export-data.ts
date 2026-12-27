import type { FacilityInRowType } from '@/features/facility/types/facility.types';
import {
  customValueText,
  editableColumns,
} from '@/features/table-column/custom-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import {
  facilityRecordStatusMap,
  facilityStatusMap,
} from '@/shared/constants/enum.constant';

export const facilityExportHeaders = [
  'STT',
  'Tên cơ sở',
  'Trạng thái cơ sở',
  'Trạng thái hồ sơ',
  'Mã hồ sơ PC07',
  'Mã trung tâm chỉ huy',
  'Số nhà/đường',
  'Khu phố',
  'Phường/xã',
  'Lĩnh vực',
  'Ngành nghề',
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
    String(facility.pc07RecordCode ?? ''),
    String(facility.commandCenter?.code ?? ''),
    facility.streetName ?? '',
    facility.neighborhood ?? '',
    facility.ward ?? '',
    facility.field?.name ?? '',
    facility.industry?.name ?? '',
    facility.managementOfficer ?? '',
    ...customColumns.map((column) => {
      const value = facility.customValues?.[column.id];
      if (typeof value === 'number') {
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
