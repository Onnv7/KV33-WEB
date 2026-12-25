import * as ExcelJS from 'exceljs';
import { facilityExportHeaders } from './facility-export-data';
import { downloadExcelWorkbook, styleExportSheet } from '@/lib/features/excel/excel-export';

export async function downloadFacilityExcel(
  rows: (string | number)[][],
  batchName: string,
) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'PCCC';
  workbook.created = new Date();
  const sheet = workbook.addWorksheet('Danh sach co so');
  sheet.columns = facilityExportHeaders.map((header, index) => ({
    header,
    width: index === 1 ? 40 : 24,
  }));
  sheet.getColumn(6).numFmt = '@';
  sheet.getColumn(7).numFmt = '@';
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
