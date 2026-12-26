import type { TableColumn } from '@/features/table-column/types/table-column.types';
import {
  matchCustomHeaders,
  parseCustomCells,
  recomputeCustomDuplicates,
} from './custom-columns';
import * as XLSX from 'xlsx';

import { industryApi } from '@/features/industry/industry.api';
import {
  mapExcelRowToObject,
  parseExcelRow,
  type ExcelRow,
} from '@/features/facility/import/excel-row';
import {
  validateExcelHeaders,
  validateExcelRow,
} from '@/features/facility/import/excel-validation';
export function readFacilityWorkbook(
  buffer: ArrayBuffer,
  industryGroups: Awaited<ReturnType<typeof industryApi.getIndustryList>>,
  columns: TableColumn[] = [],
) {
  const workbook = XLSX.read(buffer, {
    type: 'array',
    cellDates: false,
  });

  const sheetName = workbook.SheetNames.find(
    (name) => name === 'Danh sách cơ sở',
  );

  if (!sheetName) {
    throw new Error('Không tìm thấy sheet "Danh sách cơ sở" trong file Excel.');
  }

  const worksheet = workbook.Sheets[sheetName];

  if (!worksheet) {
    throw new Error('Không thể đọc dữ liệu trong sheet danh sách cơ sở.');
  }

  /** Read columns A–R by position and preserve raw numbers for validation. */
  const excelRows = XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: '',
    raw: true,
    blankrows: false,
  }) as unknown[][];

  if (excelRows.length <= 1) {
    throw new Error('Sheet danh sách cơ sở chưa có dữ liệu.');
  }

  validateExcelHeaders(excelRows[0] ?? []);

  const customHeaders = matchCustomHeaders(excelRows[0] ?? [], columns);
  const dataRows = excelRows.slice(1);

  const parsedRows: ExcelRow[] = [];

  dataRows.forEach((cells, index) => {
    const isEmptyRow = cells.every(
      (value) =>
        value === null || value === undefined || String(value).trim() === '',
    );

    if (isEmptyRow) return;

    const raw = mapExcelRowToObject(cells);

    const data = parseExcelRow(raw, industryGroups);

    const custom = parseCustomCells(
      cells,
      columns,
      customHeaders,
      Boolean(workbook.Workbook?.WBProps?.date1904),
    );
    const errors = [...validateExcelRow(raw, data), ...custom.errors];

    parsedRows.push({
      id: index + 1,
      excelRow: index + 2,
      data,
      errors,
      duplicateErrors: [],
      customValues: custom.values,
      customDisplay: custom.display,
    });
  });

  if (parsedRows.length === 0) {
    throw new Error('Không tìm thấy dòng dữ liệu cơ sở trong file Excel.');
  }
  return recomputeCustomDuplicates(parsedRows, columns);
}
