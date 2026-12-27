import * as ExcelJS from 'exceljs';
import { editableColumns } from '@/features/table-column/custom-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import { facilityExportHeaders } from './facility-export-data';
import {
  downloadExcelWorkbook,
  styleExportSheet,
} from '@/shared/excel/excel-export';

export async function downloadFacilityExcel(
  rows: (string | number)[][],
  batchName: string,
  layout?: TableColumn[],
) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'PCCC';
  workbook.created = new Date();
  const sheet = workbook.addWorksheet('Danh sach co so');
  const customColumns = layout ? editableColumns(layout) : [];
  const headers = [
    ...facilityExportHeaders,
    ...customColumns.map((column) => column.label),
  ];
  sheet.columns = headers.map((header, index) => ({
    header,
    width: index === 1 ? 40 : 24,
  }));
  sheet.getColumn(5).numFmt = '@';
  sheet.getColumn(6).numFmt = '@';
  sheet.addRows(rows);
  styleExportSheet(sheet);
  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const safeBatchName = Array.from(batchName, (character) =>
    '<>:"/\\|?*'.includes(character) || character.charCodeAt(0) < 32
      ? '_'
      : character,
  ).join('');
  await downloadExcelWorkbook(
    workbook,
    `Danh_sach_co_so_${safeBatchName}_${date}.xlsx`,
  );
}
