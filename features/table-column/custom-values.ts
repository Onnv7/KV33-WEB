import { isMultiple, isNumeric } from './column-types';
import { parseLocation } from './location';
import type {
  ColumnType,
  CustomValue,
  CustomValueChanges,
  CustomValues,
  TableColumn,
} from './types/table-column.types';

export type CustomDraft = Record<string, string | string[]>;

const PHONE_PATTERN = /^\+?\d(?:[ .-]?\d){7,14}$/;
const EMAIL_PATTERN = /^[^\s@]{1,64}@[^\s@.]+(?:\.[^\s@.]+)+$/;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const NUMBER_PATTERN = /^-?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/;

export function visibleCustomColumns(columns: TableColumn[]): TableColumn[] {
  return columns.filter((column) => !column.builtin && !column.hidden);
}

export function editableColumns(columns: TableColumn[]): TableColumn[] {
  return visibleCustomColumns(columns).filter((column) => !column.sourceKey);
}

function dayText(value: string) {
  const match = DATE_PATTERN.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
}

export function customValueText(
  column: TableColumn,
  value: CustomValue | undefined,
): string {
  if (value === undefined) return column.type === 'BOOLEAN' ? 'Không' : '';

  switch (column.type) {
    case 'INTEGER':
    case 'NUMBER':
    case 'MONEY':
    case 'PERCENT': {
      const text = value.toLocaleString('vi-VN', {
        useGrouping: column.type === 'INTEGER' ? 'min2' : 'always',
        maximumFractionDigits: 10,
      });
      if (column.type === 'MONEY') return `${text} đ`;
      return column.type === 'PERCENT' ? `${text}%` : text;
    }
    case 'DATE':
      return dayText(String(value));
    case 'DATETIME': {
      const [day, time] = String(value).split('T');
      return `${dayText(day)} ${time ?? ''}`.trim();
    }
    case 'BOOLEAN':
      return value ? 'Có' : 'Không';
    case 'ENUM':
    case 'SELECT': {
      const option = column.options.find((item) => item.id === value);
      return option ? option.label : '';
    }
    case 'MULTI_DROPLIST':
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

    if (isMultiple(column.type)) {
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

    if (isNumeric(column.type)) {
      draft[column.id] = value.toLocaleString('vi-VN', {
        useGrouping: 'always',
        maximumFractionDigits: 20,
      });
      continue;
    }

    draft[column.id] = String(value);
  }

  return draft;
}

export function groupVietnameseNumber(raw: string, decimal: boolean): string {
  const negative = raw.trimStart().startsWith('-');
  const typed =
    decimal && raw.endsWith('.') && !raw.includes(',')
      ? `${raw.slice(0, -1)},`
      : raw;
  const [whole = '', ...rest] = typed.split(',');
  const digits = whole.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const fraction =
    decimal && rest.length ? `,${rest.join('').replace(/\D/g, '')}` : '';
  return `${negative ? '-' : ''}${grouped}${fraction}`;
}

export function parseVietnameseNumber(raw: string): number | null {
  if (!NUMBER_PATTERN.test(raw)) return null;
  const normalized = raw.replace(/\./g, '').replace(',', '.');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatVietnameseNumber(value: number): string {
  return value.toLocaleString('vi-VN', {
    useGrouping: false,
    maximumFractionDigits: 20,
  });
}

function numberProblem(type: ColumnType | null, value: number) {
  if (type === 'INTEGER' && !Number.isInteger(value))
    return 'chỉ nhập số nguyên';
  if (type === 'MONEY' && (!Number.isInteger(value) || value < 0))
    return 'nhập số tiền tròn đồng, không âm';
  if (type === 'PERCENT' && (value < 0 || value > 100))
    return 'nhập từ 0 đến 100';
  return Math.abs(value) > 1e15 ? 'số quá lớn' : '';
}

function textProblem(type: ColumnType | null, value: string) {
  if (type === 'PHONE' && !PHONE_PATTERN.test(value))
    return 'số điện thoại không hợp lệ';
  if (type === 'EMAIL' && !EMAIL_PATTERN.test(value))
    return 'email không hợp lệ';
  if (
    type === 'URL' &&
    !(/^https?:\/\/\S+$/i.test(value) && URL.canParse(value))
  )
    return 'liên kết phải bắt đầu bằng http:// hoặc https://';
  return '';
}

export function parseCustomDraft(
  columns: TableColumn[],
  draft: CustomDraft,
): { values: CustomValueChanges; error?: string } {
  const values: CustomValueChanges = {};

  for (const column of editableColumns(columns)) {
    const raw = draft[column.id];

    if (isMultiple(column.type)) {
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

    if (column.type === 'BOOLEAN') {
      values[column.id] = raw === 'true' ? true : null;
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

    if (isNumeric(column.type)) {
      const parsed = parseVietnameseNumber(text);
      const problem =
        parsed === null
          ? 'số không hợp lệ'
          : numberProblem(column.type, parsed);
      if (problem) return { values, error: `${column.label}: ${problem}` };
      if (
        parsed !== null &&
        column.rules?.min !== undefined &&
        parsed < column.rules.min
      )
        return {
          values,
          error: `${column.label}: nhỏ nhất là ${formatVietnameseNumber(column.rules.min)}`,
        };
      if (
        parsed !== null &&
        column.rules?.max !== undefined &&
        parsed > column.rules.max
      )
        return {
          values,
          error: `${column.label}: lớn nhất là ${formatVietnameseNumber(column.rules.max)}`,
        };
      values[column.id] = parsed;
      continue;
    }

    if (column.type === 'LOCATION') {
      const parsed = parseLocation(text);
      if (!parsed)
        return { values, error: `${column.label}: tọa độ không hợp lệ` };
      values[column.id] = parsed;
      continue;
    }

    if (
      column.rules?.maxLength !== undefined &&
      Array.from(text).length > column.rules.maxLength
    )
      return {
        values,
        error: `${column.label}: tối đa ${column.rules.maxLength} ký tự`,
      };

    const problem = textProblem(column.type, text);
    if (problem) return { values, error: `${column.label}: ${problem}` };
    values[column.id] = text;
  }

  return { values };
}
