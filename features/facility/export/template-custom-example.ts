import { isMultiple, isNumeric } from '@/features/table-column/column-types';
import {
  formatVietnameseNumber,
  parseCustomDraft,
} from '@/features/table-column/custom-values';
import type { CustomDraft } from '@/features/table-column/custom-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';

export function customColumnExample(column: TableColumn): string | number {
  const options = column.options.filter((option) => !option.hidden);
  let value: CustomDraft[string];
  if (isNumeric(column.type)) {
    let minimum =
      column.rules.min ??
      (column.type === 'MONEY' || column.type === 'PERCENT' ? 0 : -1e15);
    let maximum = column.rules.max ?? (column.type === 'PERCENT' ? 100 : 1e15);
    if (column.type === 'INTEGER' || column.type === 'MONEY') {
      minimum = Math.ceil(minimum);
      maximum = Math.floor(maximum);
    }
    value = formatVietnameseNumber(Math.max(minimum, Math.min(maximum, 1)));
  } else if (isMultiple(column.type)) {
    value = options[0] ? [options[0].id] : [];
  } else if (column.type === 'SELECT' || column.type === 'ENUM') {
    value = options[0]?.id ?? '';
  } else {
    const examples: Record<string, string> = {
      BOOLEAN: 'true',
      DATE: '2026-01-01',
      TIME: '08:00',
      DATETIME: '2026-01-01T08:00',
      PHONE: '0901234567',
      EMAIL: 'a@b.vn',
      URL: 'http://a.vn',
      LOCATION: '10.776900,106.700900',
    };
    value = examples[column.type ?? ''] ?? 'Mẫu';
    if (column.rules.maxLength !== undefined)
      value = Array.from(value).slice(0, column.rules.maxLength).join('');
  }
  const parsed = parseCustomDraft([column], { [column.id]: value });
  if (parsed.error && column.required)
    throw new Error(
      `Không tạo được giá trị mẫu hợp lệ cho cột "${column.label}". Vui lòng kiểm tra kiểu dữ liệu, lựa chọn và quy tắc cột.`,
    );
  if (parsed.error || parsed.values[column.id] === null) return '';
  const result = parsed.values[column.id];
  if (typeof result === 'number') return result;
  if (column.type === 'BOOLEAN') return 'Có';
  if (
    column.type === 'SELECT' ||
    column.type === 'ENUM' ||
    isMultiple(column.type)
  )
    return options
      .filter((option) =>
        Array.isArray(value) ? value.includes(option.id) : value === option.id,
      )
      .map((option) => option.label)
      .join('; ');
  return String(result);
}
