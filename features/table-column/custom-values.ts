import type {
  CustomValue,
  CustomValueChanges,
  CustomValues,
  TableColumn,
} from './types/table-column.types';

export type CustomDraft = Record<string, string | string[]>;

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const NUMBER_PATTERN = /^-?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/;

export function editableColumns(columns: TableColumn[]): TableColumn[] {
  return columns.filter((column) => !column.builtin && !column.hidden);
}

export function customValueText(
  column: TableColumn,
  value: CustomValue | undefined,
): string {
  if (value === undefined) return '';

  switch (column.type) {
    case 'NUMBER':
      return typeof value === 'number'
        ? value.toLocaleString('vi-VN', { maximumFractionDigits: 10 })
        : String(value);
    case 'DATE': {
      const text = String(value);
      const match = DATE_PATTERN.exec(text);
      if (!match) return text;
      const [, year, month, day] = match;
      return `${day}/${month}/${year}`;
    }
    case 'BOOLEAN':
      return value ? 'Có' : 'Không';
    case 'SELECT': {
      const option = column.options.find((item) => item.id === value);
      return option ? option.label : '';
    }
    case 'MULTI_SELECT': {
      if (!Array.isArray(value)) return '';
      const labels: string[] = [];
      for (const id of value) {
        const option = column.options.find((item) => item.id === id);
        if (option) labels.push(option.label);
      }
      return labels.join(', ');
    }
    default:
      return String(value);
  }
}

export function customDraft(
  columns: TableColumn[],
  values?: CustomValues | null,
): CustomDraft {
  const draft: CustomDraft = {};

  for (const column of editableColumns(columns)) {
    const value = values?.[column.id];

    if (column.type === 'MULTI_SELECT') {
      draft[column.id] = Array.isArray(value) ? value : [];
      continue;
    }

    if (value === undefined || value === null) {
      draft[column.id] = '';
      continue;
    }

    if (column.type === 'BOOLEAN') {
      draft[column.id] = value ? 'true' : 'false';
      continue;
    }

    if (column.type === 'NUMBER') {
      draft[column.id] = value.toLocaleString('vi-VN', {
        useGrouping: false,
        maximumFractionDigits: 20,
      });
      continue;
    }

    draft[column.id] = String(value);
  }

  return draft;
}

function parseVietnameseNumber(raw: string): number | null {
  if (!NUMBER_PATTERN.test(raw)) return null;
  const normalized = raw.replace(/\./g, '').replace(',', '.');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseCustomDraft(
  columns: TableColumn[],
  draft: CustomDraft,
): { values: CustomValueChanges; error?: string } {
  const values: CustomValueChanges = {};

  for (const column of editableColumns(columns)) {
    const raw = draft[column.id];

    if (column.type === 'MULTI_SELECT') {
      const selected = Array.isArray(raw) ? raw.filter(Boolean) : [];
      if (selected.length === 0) {
        if (column.required) {
          return { values, error: `Vui lòng nhập ${column.label}` };
        }
        values[column.id] = null;
      } else {
        values[column.id] = selected;
      }
      continue;
    }

    const text = typeof raw === 'string' ? raw.trim() : '';

    if (text === '') {
      if (column.required) {
        return { values, error: `Vui lòng nhập ${column.label}` };
      }
      values[column.id] = null;
      continue;
    }

    if (column.type === 'BOOLEAN') {
      values[column.id] = text === 'true';
      continue;
    }

    if (column.type === 'NUMBER') {
      const parsed = parseVietnameseNumber(text);
      if (parsed === null) {
        return { values, error: `${column.label}: số không hợp lệ` };
      }
      values[column.id] = parsed;
      continue;
    }

    values[column.id] = text;
  }

  return { values };
}
