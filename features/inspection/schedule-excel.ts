import { facilityRoleColumn } from '@/features/facility/facility-column-rules';
import {
  customValueText,
  editableColumns,
} from '@/features/table-column/custom-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import type { CatalogItem } from '@/features/catalog/types/catalog.types';
import { defaultInspectionType } from './inspection-type';
import { Workbook } from 'exceljs';
import { facilityStatusMap } from '@/shared/constants/enum.constant';
import { styleExportSheet } from '@/shared/excel/excel-export';
import type { FacilityItemType } from '@/features/facility/types/facility-response.types';
import { formatFacilityAddress } from './facility-address';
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
      result ? facilityStatusMap[result.facilityStatus] : null,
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

export function buildScheduleTemplate(
  facilities: FacilityItemType[],
  types: readonly CatalogItem[],
) {
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet('Đăng ký lịch');
  const lookup = workbook.addWorksheet('Danh mục loại kiểm tra', {
    state: 'hidden',
  });
  const defaultName = defaultInspectionType(types)?.name;
  if (types.length) {
    lookup.addRows(types.map(({ name }) => [name]));
    workbook.definedNames.add(
      "'" + lookup.name + "'!$A$1:$A$" + types.length,
      'InspectionTypeNames',
    );
  }
  sheet.columns = [7, 36, 18, 44, 26, 18, 20, 36, 40].map((width) => ({
    width,
  }));
  sheet.addRow([
    'STT',
    'Tên cơ sở',
    'Mã PC07',
    'Địa chỉ',
    'Cán bộ quản lý',
    'Ngày kiểm tra',
    'Loại kiểm tra',
    'Ghi chú',
    'ID cơ sở',
  ]);
  facilities.forEach((facility, index) => {
    const row = sheet.addRow([
      index + 1,
      facility.name,
      facility.pc07RecordCode,
      formatFacilityAddress(facility),
      facility.managementOfficer,
      null,
      defaultName ?? null,
      null,
      facility.id,
    ]);
    if (types.length) {
      row.getCell(7).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['InspectionTypeNames'],
        showErrorMessage: true,
        error: 'Vui lòng chọn loại kiểm tra trong danh sách.',
      };
    }
  });
  styleExportSheet(sheet);
  sheet.getColumn(6).numFmt = 'dd/mm/yyyy';
  sheet.getColumn(9).hidden = true;
  const guide = workbook.addWorksheet('Hướng dẫn');
  guide.getColumn(1).width = 105;
  guide.addRows([
    ['Hướng dẫn đăng ký lịch kiểm tra'],
    [
      '1. Điền ngày kiểm tra theo dạng ngày Excel, dd/mm/yyyy hoặc yyyy-mm-dd. Bỏ trống ngày để bỏ qua.',
    ],
    [
      defaultName
        ? '2. Chọn loại kiểm tra. Ô trống dùng loại mặc định: ' +
          defaultName +
          '. Ghi chú tối đa 1.000 ký tự.'
        : '2. Danh mục chưa có loại kiểm tra đang hiện. Ghi chú tối đa 1.000 ký tự.',
    ],
    [
      '3. Giữ nguyên thông tin cơ sở và cột ẩn. Cán bộ phụ trách là người đang quản lý cơ sở.',
    ],
    [
      '4. Lưu tệp .xlsx tối đa 5 MB, tối đa 500 dòng có ngày. Xem lại các dòng hợp lệ rồi xác nhận nhập.',
    ],
  ]);
  guide.getRow(1).font = { bold: true, size: 14 };
  return workbook;
}
