import { facilityRoleColumn } from '@/features/facility/facility-column-rules';
import {
  customValueText,
  editableColumns,
} from '@/features/table-column/custom-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import type { CatalogItem } from '@/features/catalog/types/catalog.types';
import { defaultInspectionType } from './inspection-type';
import { Workbook } from 'exceljs';
import { styleExportSheet } from '@/shared/excel/excel-export';
import type { FacilityItemType } from '@/features/facility/types/facility-response.types';
import { formatFacilityAddress } from './facility-address';
import { scheduleFacilityLabels } from './schedule-import';
import type { InspectionSchedule } from './types/inspection.types';
import { inspectionStatusLabels } from './labels';

function excelDate(day?: string | null) {
  return day ? new Date(day + 'T00:00:00Z') : null;
}

export function buildScheduleExport(
  rows: InspectionSchedule[],
  layout: TableColumn[] = [],
  facilityLayout: TableColumn[] = [],
) {
  const workbook = new Workbook();
  const customColumns = editableColumns(layout);
  const roleColumns = (['ownerType', 'appendix'] as const).flatMap((role) => {
    const column = facilityRoleColumn(facilityLayout, role);
    return column ? [column] : [];
  });
  const sheet = workbook.addWorksheet('Lịch kiểm tra');
  sheet.columns = [7, 18, 36, 18, 44, 26, 20, 20, 12, 26, 34, 34].map(
    (width) => ({ width }),
  );
  sheet.addRow([
    'STT',
    'Ngày kiểm tra',
    'Tên cơ sở',
    'Mã PC07',
    'Địa chỉ',
    'Cán bộ',
    'Loại kiểm tra',
    'Trạng thái',
    'Báo bù',
    'Trạng thái cơ sở',
    'Ghi chú đăng ký',
    'Ghi chú báo cáo',
    ...customColumns.map(({ label }) => label),
  ]);
  rows.forEach(({ facility, result, ...item }, index) => {
    sheet.addRow([
      index + 1,
      excelDate(item.inspectionDay),
      facility.name,
      facility.pc07RecordCode,
      formatFacilityAddress(facility),
      item.officerName,
      item.type.name,
      inspectionStatusLabels[item.inspectionStatus],
      item.late ? 'Có' : 'Không',
      result ? (result.facilityStatus?.label ?? '—') : null,
      item.registrationNote,
      result?.note,
      ...roleColumns.map((column) =>
        customValueText(column, item.facilityValues?.[column.id]),
      ),
      ...customColumns.map((column) => {
        if (!result) return null;
        const value = result.customValues?.[column.id];
        return typeof value === 'number'
          ? value
          : customValueText(column, value);
      }),
    ]);
  });
  customColumns.forEach((column, index) => {
    const target = sheet.getColumn(index + 13);
    target.width = 24;
    if (column.type === 'MONEY') target.numFmt = '#,##0';
  });
  styleExportSheet(sheet);
  sheet.getColumn(2).numFmt = 'dd/mm/yyyy';
  return workbook;
}

const templateRows = 500;

export async function buildScheduleTemplate(
  facilities: FacilityItemType[],
  types: readonly CatalogItem[],
) {
  const workbook = new Workbook();
  workbook.calcProperties.fullCalcOnLoad = true;
  const sheet = workbook.addWorksheet('Đăng ký lịch');
  const lookup = workbook.addWorksheet('Danh mục loại kiểm tra', {
    state: 'hidden',
  });
  const list = workbook.addWorksheet('Danh sách cơ sở', { state: 'hidden' });
  const defaultName = defaultInspectionType(types)?.name;
  if (types.length) {
    lookup.addRows(types.map(({ name }) => [name]));
    workbook.definedNames.add(
      "'" + lookup.name + "'!$A$1:$A$" + types.length,
      'InspectionTypeNames',
    );
  }

  const labels = scheduleFacilityLabels(facilities);
  list.addRow([
    'Cơ sở',
    'ID cơ sở',
    'Mã PC07',
    'Mã TTCH',
    'Số nhà/đường',
    'Khu phố',
    'Phường',
    'Lĩnh vực',
    'Ngành nghề',
    'Cán bộ quản lý',
    'Địa chỉ',
    'Lĩnh vực / Ngành nghề',
  ]);
  facilities.forEach((facility, index) => {
    list.addRow([
      labels[index],
      facility.id,
      facility.pc07RecordCode,
      facility.commandCenter?.code,
      facility.streetName,
      facility.neighborhood,
      facility.ward,
      facility.field?.name,
      facility.industry?.name,
      facility.managementOfficer,
      formatFacilityAddress(facility),
      [facility.field?.name, facility.industry?.name]
        .filter(Boolean)
        .join(' / '),
    ]);
  });
  const lastRow = Math.max(facilities.length, 1) + 1;
  const listRange = (column: string) =>
    "'" + list.name + "'!$" + column + '$2:$' + column + '$' + lastRow;
  workbook.definedNames.add(listRange('A'), 'FacilityChoices');

  sheet.columns = [7, 52, 18, 16, 44, 34, 26, 18, 20, 36, 40].map((width) => ({
    width,
  }));
  sheet.addRow([
    'STT',
    'Cơ sở',
    'Mã PC07',
    'Mã TTCH',
    'Địa chỉ',
    'Lĩnh vực / Ngành nghề',
    'Cán bộ quản lý',
    'Ngày kiểm tra',
    'Loại kiểm tra',
    'Ghi chú',
    'ID cơ sở',
  ]);
  styleExportSheet(sheet);

  const border = { style: 'thin', color: { argb: 'FFD1D5DB' } } as const;
  const autoColumns: Record<number, string> = {
    3: 'C',
    4: 'D',
    5: 'K',
    6: 'L',
    7: 'J',
    11: 'B',
  };
  const inputColumns = [2, 8, 9, 10];
  for (let number = 2; number <= templateRows + 1; number++) {
    const row = sheet.getRow(number);
    for (let column = 1; column <= 11; column++) {
      const cell = row.getCell(column);
      const input = inputColumns.includes(column);
      cell.style = {
        alignment: {
          vertical: 'middle',
          horizontal: column === 2 ? 'left' : 'center',
        },
        border: { top: border, left: border, bottom: border, right: border },
        protection: { locked: !input },
        ...(column in autoColumns
          ? {
              fill: {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFF3F4F6' },
              },
            }
          : {}),
        ...(column === 8 ? { numFmt: 'dd/mm/yyyy' } : {}),
      };
      const source = autoColumns[column];
      if (source)
        cell.value = {
          formula:
            'IFERROR(INDEX(' +
            listRange(source) +
            ',MATCH($B' +
            number +
            ',FacilityChoices,0))&"","")',
        };
    }
    row.getCell(1).value = {
      formula: 'IF($B' + number + '="","",ROW()-1)',
    };
    row.getCell(2).dataValidation = {
      type: 'list',
      allowBlank: true,
      formulae: ['FacilityChoices'],
      showErrorMessage: true,
      error: 'Vui lòng chọn cơ sở trong danh sách.',
    };
    row.getCell(8).dataValidation = {
      type: 'date',
      operator: 'greaterThan',
      allowBlank: true,
      formulae: [new Date(Date.UTC(2000, 0, 1))],
      showErrorMessage: true,
      error: 'Vui lòng nhập ngày theo dạng dd/mm/yyyy.',
    };
    if (types.length) {
      row.getCell(9).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['InspectionTypeNames'],
        showErrorMessage: true,
        error: 'Vui lòng chọn loại kiểm tra trong danh sách.',
      };
    }
  }
  sheet.getColumn(11).hidden = true;
  sheet.autoFilter = { from: 'A1', to: { row: templateRows + 1, column: 11 } };
  const password = Array.from(crypto.getRandomValues(new Uint32Array(4))).join(
    '-',
  );
  await sheet.protect(password, {
    selectLockedCells: true,
    selectUnlockedCells: true,
    formatColumns: true,
    autoFilter: true,
    spinCount: 1000,
  });

  const guide = workbook.addWorksheet('Hướng dẫn');
  guide.getColumn(1).width = 105;
  guide.addRows([
    ['Hướng dẫn đăng ký lịch kiểm tra'],
    [
      '1. Chọn cơ sở ở cột “Cơ sở” (Excel 365 cho phép gõ để tìm trong danh sách). Các cột màu xám tự điền theo cơ sở và đã khóa.',
    ],
    [
      '2. Nhập ngày kiểm tra theo dạng ngày Excel, dd/mm/yyyy. Bỏ trống ngày để bỏ qua.',
    ],
    [
      defaultName
        ? '3. Chọn loại kiểm tra. Ô trống dùng loại mặc định: ' +
          defaultName +
          '. Ghi chú tối đa 1.000 ký tự.'
        : '3. Danh mục chưa có loại kiểm tra đang hiện. Ghi chú tối đa 1.000 ký tự.',
    ],
    [
      '4. Lưu tệp .xlsx tối đa 5 MB, tối đa 500 dòng có ngày. Xem lại các dòng hợp lệ rồi xác nhận nhập.',
    ],
  ]);
  guide.getRow(1).font = { bold: true, size: 14 };
  return workbook;
}
