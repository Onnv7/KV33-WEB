import * as XLSX from 'xlsx';
import { isMultiple, isNumeric } from '@/features/table-column/column-types';
import {
  editableColumns,
  formatVietnameseNumber,
  parseCustomDraft,
} from '@/features/table-column/custom-values';
import type { CustomDraft } from '@/features/table-column/custom-values';
import type {
  CustomValueChanges,
  TableColumn,
} from '@/features/table-column/types/table-column.types';
import type { ExcelRow } from './excel-row';
import { EXPECTED_HEADERS } from './excel-row';

const normalize = (value: string) => value.trim().toLocaleLowerCase('vi-VN');

export function matchCustomHeaders(headers: unknown[], columns: TableColumn[]) {
  const visible = editableColumns(columns);
  const matches = new Map<string, number>();
  headers.slice(EXPECTED_HEADERS.length).forEach((value, offset) => {
    const label = String(value ?? '')
      .trim()
      .replace(/\s*\*\s*$/, '')
      .trim();
    if (!label) return;
    const column = visible.find(
      (item) => normalize(item.label) === normalize(label),
    );
    if (!column)
      throw new Error(`Tiêu đề cột bổ sung không xác định: "${label}".`);
    if (matches.has(column.id))
      throw new Error(`Tiêu đề cột "${column.label}" bị lặp.`);
    matches.set(column.id, offset + EXPECTED_HEADERS.length);
  });
  for (const column of visible) {
    if (column.required && !matches.has(column.id)) {
      throw new Error(`Thiếu cột bắt buộc "${column.label}".`);
    }
  }
  return matches;
}

function dateText(
  value: unknown,
  type: TableColumn['type'],
  date1904: boolean,
): string {
  if (typeof value === 'number') {
    const date = XLSX.SSF.parse_date_code(value, { date1904 });
    if (!date) return String(value);
    const day = `${String(date.y).padStart(4, '0')}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`;
    const time = `${String(date.H).padStart(2, '0')}:${String(date.M).padStart(2, '0')}`;
    return type === 'DATE' ? day : type === 'TIME' ? time : `${day}T${time}`;
  }
  const text = String(value ?? '').trim();
  if (type === 'TIME') return text;
  return text.replace(
    /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}:\d{2}))?$/,
    (_, day, month, year, time) =>
      `${year}-${month}-${day}${time ? `T${time}` : ''}`,
  );
}

export function parseCustomCells(
  cells: unknown[],
  columns: TableColumn[],
  headers: Map<string, number>,
  date1904 = false,
) {
  const draft: CustomDraft = {};
  const errors: string[] = [];
  const display: Record<string, string> = {};
  for (const column of editableColumns(columns)) {
    const index = headers.get(column.id);
    const raw = index === undefined ? '' : cells[index];
    const text = String(raw ?? '').trim();
    display[column.id] = text;
    if (
      column.type === 'SELECT' ||
      column.type === 'ENUM' ||
      isMultiple(column.type)
    ) {
      const labels = text
        ? isMultiple(column.type)
          ? text.split(';').filter((label) => label.trim())
          : [text]
        : [];
      const ids = labels.map((label) => {
        const option = column.options.find(
          (item) => !item.hidden && normalize(item.label) === normalize(label),
        );
        if (!option)
          errors.push(
            `${column.label}: lựa chọn "${label.trim()}" không hợp lệ.`,
          );
        return option?.id ?? '';
      });
      draft[column.id] = isMultiple(column.type) ? ids : (ids[0] ?? '');
    } else if (column.type === 'BOOLEAN') {
      const value = normalize(text);
      if (value && value !== 'có' && value !== 'không')
        errors.push(`${column.label}: phải nhập Có hoặc Không.`);
      draft[column.id] = value === 'có' ? 'true' : '';
    } else if (
      column.type === 'DATE' ||
      column.type === 'TIME' ||
      column.type === 'DATETIME'
    ) {
      draft[column.id] = dateText(raw, column.type, date1904);
      display[column.id] = draft[column.id] as string;
    } else {
      draft[column.id] =
        typeof raw === 'number' && isNumeric(column.type)
          ? formatVietnameseNumber(raw)
          : text;
    }
  }
  const values: CustomValueChanges = {};
  for (const column of editableColumns(columns)) {
    const result = parseCustomDraft([column], draft);
    Object.assign(values, result.values);
    if (result.error) errors.push(result.error);
  }
  return { values, errors, display };
}

export function recomputeCustomDuplicates(
  rows: ExcelRow[],
  columns: TableColumn[],
): ExcelRow[] {
  const uniqueColumns = editableColumns(columns).filter(
    (column) => column.rules?.unique,
  );
  const counts = new Map<string, number>();
  const keyFor = (row: ExcelRow, column: TableColumn) => {
    const value = row.customValues[column.id];
    if (value === null || value === undefined || value === '') return '';
    let text = normalize(String(value));
    if (column.type === 'PHONE') text = text.replace(/[ .-]/g, '');
    return `${column.id}\0${text}`;
  };
  for (const row of rows)
    for (const column of uniqueColumns) {
      const key = keyFor(row, column);
      if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  return rows.map((row) => {
    const duplicateErrors = uniqueColumns
      .filter((column) => (counts.get(keyFor(row, column)) ?? 0) > 1)
      .map((column) => `${column.label}: giá trị bị trùng trong file.`);
    return {
      ...row,
      errors: [
        ...row.errors.filter((error) => !row.duplicateErrors.includes(error)),
        ...duplicateErrors,
      ],
      duplicateErrors,
    };
  });
}
