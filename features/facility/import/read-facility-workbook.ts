import { legacyHeaderIndexes, mergeLegacyCells } from './legacy-columns';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import {
  matchCustomHeaders,
  matchFixedHeaders,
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
import { validateExcelRow } from '@/features/facility/import/excel-validation';
import {
  defaultFacilityFieldRules,
  type FacilityFieldRules,
} from '../facility-field-rules';
export function readFacilityWorkbook(
  buffer: ArrayBuffer,
  industryGroups: Awaited<ReturnType<typeof industryApi.getIndustryList>>,
  columns: TableColumn[] = [],
  rules: FacilityFieldRules = defaultFacilityFieldRules,
  locations: ReadonlyMap<string, string> = new Map(),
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

  const excelRows = XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: '',
    raw: true,
    blankrows: false,
  }) as unknown[][];

  if (excelRows.length <= 1) {
    throw new Error('Sheet danh sách cơ sở chưa có dữ liệu.');
  }

  const dataRows = excelRows.slice(1);
  const fixedHeaders = matchFixedHeaders(excelRows[0] ?? []);
  const customHeaders = matchCustomHeaders(
    excelRows[0] ?? [],
    columns,
    dataRows,
    fixedHeaders,
  );

  const legacyHeaders = legacyHeaderIndexes(excelRows[0] ?? []);
  const parsedRows: ExcelRow[] = [];

  dataRows.forEach((cells, index) => {
    const isEmptyRow = cells.every(
      (value) =>
        value === null || value === undefined || String(value).trim() === '',
    );

    if (isEmptyRow) return;

    const raw = mapExcelRowToObject(cells, fixedHeaders);

    const data = parseExcelRow(raw, industryGroups);

    const legacy = mergeLegacyCells(
      cells,
      columns,
      customHeaders,
      legacyHeaders,
    );
    const custom = parseCustomCells(
      legacy.cells,
      columns,
      legacy.headers,
      Boolean(workbook.Workbook?.WBProps?.date1904),
      locations,
    );
    const errors = [
      ...validateExcelRow(raw, data, rules),
      ...custom.errors,
      ...legacy.errors,
    ];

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

export function workbookTexts(buffer: ArrayBuffer) {
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: false });
  const sheet = workbook.Sheets['Danh sách cơ sở'];
  if (!sheet) return [];
  return Object.entries(sheet).flatMap(([address, cell]) =>
    address.startsWith('!') || typeof (cell as XLSX.CellObject).v !== 'string'
      ? []
      : [(cell as XLSX.CellObject).v as string],
  );
}
