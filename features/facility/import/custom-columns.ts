import {
  facilityFormColumns,
  parseFacilityDraft,
} from '../facility-column-rules';
import { legacyHeaderIndexes, normalizeHeader } from './legacy-columns';
import * as XLSX from 'xlsx';
import { isMultiple, isNumeric } from '@/features/table-column/column-types';
import { parseLocation } from '@/features/table-column/location';
import {
  editableColumns,
  formatVietnameseNumber,
} from '@/features/table-column/custom-values';
import type { CustomDraft } from '@/features/table-column/custom-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import type { ExcelRow } from './excel-row';
import { EXPECTED_HEADERS, FIXED_FIELDS, readBoolean } from './excel-row';

const normalize = (value: string) =>
  value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi');

export function matchFixedHeaders(headers: unknown[]) {
  const matches = new Map<string, number>();
  EXPECTED_HEADERS.forEach((header, index) => {
    const positions = headers.flatMap((value, position) =>
      normalizeHeader(value).replace(
        'trạng thái hoạt động',
        'trạng thái cơ sở',
      ) === normalizeHeader(header)
        ? [position]
        : [],
    );
    if (positions.length === 0)
      throw new Error(`Thiếu cột bắt buộc "${header}".`);
    if (positions.length > 1)
      throw new Error(`Tiêu đề cột "${header}" bị lặp.`);
    matches.set(FIXED_FIELDS[index], positions[0]);
  });
  return matches;
}

export function matchCustomHeaders(
  headers: unknown[],
  columns: TableColumn[],
  dataRows: unknown[][],
  fixedHeaders: Map<string, number>,
) {
  const visible = editableColumns(columns);
  const matches = new Map<string, number>();
  const fixedPositions = new Set(fixedHeaders.values());
  const legacyPositions = new Set(legacyHeaderIndexes(headers).values());
  const width = dataRows.reduce(
    (width, row) => Math.max(width, row.length),
    headers.length,
  );
  Array.from({ length: width }, (_, index) => headers[index]).forEach(
    (value, index) => {
      if (fixedPositions.has(index)) return;
      const label = String(value ?? '')
        .trim()
        .replace(/\s*\*\s*$/, '')
        .trim();
      const candidates = visible.filter(
        (item) => normalizeHeader(item.label) === normalizeHeader(label),
      );
      if (candidates.length === 0) {
        const withoutSuffix = (text: string) =>
          normalizeHeader(text)
            .replace(/\s*(?:\(m[²³]\)|\?)\s*$/, '')
            .trim();
        candidates.push(
          ...visible.filter(
            (item) => withoutSuffix(item.label) === withoutSuffix(label),
          ),
        );
      }
      if (candidates.length > 1)
        throw new Error(
          `Tiêu đề cột "${label}" khớp với nhiều cột cơ sở. Vui lòng dùng nhãn cột riêng biệt.`,
        );
      const column = candidates[0];
      if (!column) {
        if (legacyPositions.has(index)) return;
        if (dataRows.some((row) => String(row[index] ?? '').trim()))
          throw new Error(
            `Cột "${label || `#${index + 1}`}" có dữ liệu nhưng không khớp với cột cơ sở hiện tại. Vui lòng kiểm tra tiêu đề cột.`,
          );
        return;
      }
      if (matches.has(column.id))
        throw new Error(`Tiêu đề cột "${column.label}" bị lặp.`);
      matches.set(column.id, index);
    },
  );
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
  locations: ReadonlyMap<string, string> = new Map(),
) {
  const draft: CustomDraft = {};
  const cellErrors: { columnId: string; message: string }[] = [];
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
      const shown: string[] = [];
      const ids = labels.map((label) => {
        const option = column.options.find(
          (item) =>
            !item.hidden &&
            (normalize(item.label) === normalize(label) ||
              item.id === label.trim()),
        );
        if (!option)
          cellErrors.push({
            columnId: column.id,
            message: `${column.label}: lựa chọn "${label.trim()}" không hợp lệ.`,
          });
        shown.push(option?.label ?? label.trim());
        return option?.id ?? '';
      });
      display[column.id] = shown.join(', ');
      draft[column.id] = isMultiple(column.type) ? ids : (ids[0] ?? '');
    } else if (column.type === 'BOOLEAN') {
      const value = readBoolean(raw);
      if (text && value === undefined)
        cellErrors.push({
          columnId: column.id,
          message: `${column.label}: phải nhập Có hoặc Không.`,
        });
      draft[column.id] = value ? 'true' : '';
    } else if (
      column.type === 'DATE' ||
      column.type === 'TIME' ||
      column.type === 'DATETIME'
    ) {
      draft[column.id] = dateText(raw, column.type, date1904);
      display[column.id] = draft[column.id] as string;
    } else if (column.type === 'LOCATION') {
      const normalized = locations.get(text) ?? parseLocation(text);
      draft[column.id] = normalized ?? text;
      display[column.id] = normalized ?? text;
    } else {
      draft[column.id] =
        typeof raw === 'number' && isNumeric(column.type)
          ? formatVietnameseNumber(raw)
          : text;
    }
  }
  const parsed = parseFacilityDraft(columns, draft);
  const active = new Set(
    facilityFormColumns(columns, draft).map((column) => column.id),
  );
  const errors = cellErrors
    .filter(({ columnId }) => active.has(columnId))
    .map(({ message }) => message);
  if (parsed.error) errors.push(parsed.error);
  return { values: parsed.values, errors, display };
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
