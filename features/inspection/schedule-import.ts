import { formatDate } from '@/shared/format-date';
import type { CellValue, Workbook } from 'exceljs';
import type { FacilityItemType } from '@/features/facility/types/facility-response.types';
import type { ImportEntry, ImportResult } from './types/inspection.types';
import type { CatalogItem } from '@/features/catalog/types/catalog.types';
import { defaultInspectionType } from './inspection-type';
import type { Officer } from '@/features/account/account.api';
import { isMultiple, isNumeric } from '@/features/table-column/column-types';
import {
  editableColumns,
  parseCustomDraft,
  type CustomDraft,
} from '@/features/table-column/custom-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';

export class ScheduleFileError extends Error {}

type Facility = Pick<FacilityItemType, 'id' | 'name' | 'pc07RecordCode'>;
export type PreviewRow = {
  number: number;
  facility: string;
  date: string;
  type: string;
  error?: string;
  entry?: ImportEntry;
};

function parseScheduleDate(value: CellValue) {
  if (value instanceof Date) {
    return Number.isFinite(value.getTime())
      ? value.toISOString().slice(0, 10)
      : undefined;
  }
  if (typeof value !== 'string') return;
  const iso = value.trim().replace(/^(\d{2})\/(\d{2})\/(\d{4})$/, '$3-$2-$1');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso.startsWith('0000')) return;
  const date = new Date(iso + 'T00:00:00Z');
  if (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === iso
  )
    return iso;
}

function labelVariants({ id, name, pc07RecordCode }: Facility) {
  const clean = (value: string) =>
    value.replace(/[~*?]/g, ' ').replace(/\s+/g, ' ').trim();
  const base =
    clean(name).slice(0, 180) +
    ' — ' +
    (clean(pc07RecordCode ?? '') || id.slice(0, 8));
  return [base, base + ' — ' + id.slice(0, 8), base + ' — ' + id];
}

function labelIndex(facilities: Facility[]) {
  const index = new Map<string, Facility | null>();
  for (const item of facilities) {
    for (const variant of labelVariants(item)) {
      const key = variant.toLowerCase();
      index.set(key, index.has(key) && index.get(key) !== item ? null : item);
    }
  }
  return index;
}

export function scheduleFacilityLabels(facilities: Facility[]) {
  const index = labelIndex(facilities);
  return facilities.map((item) => {
    const variants = labelVariants(item);
    return (
      variants.find((variant) => index.get(variant.toLowerCase()) === item) ??
      variants[2]
    );
  });
}

function uniqueIndex(items: Facility[], field: keyof Facility) {
  const index = new Map<string, Facility | null>();
  for (const item of items) {
    const key = item[field]?.trim();
    if (key) index.set(key, index.has(key) ? null : item);
  }
  return index;
}

export const scheduleHeaders = {
  number: 'STT',
  facility: 'Cơ sở',
  date: 'Ngày kiểm tra',
  officer: 'Cán bộ kiểm tra',
  type: 'Loại kiểm tra',
  note: 'Ghi chú',
  facilityId: 'ID cơ sở',
};

export function scheduleTemplateColumns(layout: TableColumn[]) {
  const used = new Set(Object.values(scheduleHeaders));
  const titled = (column: TableColumn) => {
    let header = column.label.trim();
    for (let index = 2; used.has(header); index++)
      header = `${column.label.trim()} (${index})`;
    used.add(header);
    return { column, header };
  };
  const sources = layout
    .filter(
      (column) =>
        !column.hidden && column.sourceKey && column.sourceKey !== 'name',
    )
    .map(titled);
  const inputs = editableColumns(layout)
    .map(titled)
    .map((item) => ({
      ...item,
      header: item.column.required ? `${item.header} *` : item.header,
    }));
  return { sources, inputs };
}

export function officerLabels(officers: readonly Officer[]) {
  return officers.map(({ id, fullName }) => {
    const name = fullName.trim();
    const shared = officers.filter((item) => item.fullName.trim() === name);
    return {
      id,
      label: shared.length > 1 ? `${name} — ${id.slice(0, 8)}` : name,
    };
  });
}

function optionId(column: TableColumn, label: string) {
  const key = label.trim().toLowerCase();
  return column.options.find(
    (option) => !option.hidden && option.label.trim().toLowerCase() === key,
  )?.id;
}

function draftValue(
  column: TableColumn,
  value: CellValue,
  text: string,
): { draft: string | string[] } | { error: string } {
  const invalid = { error: `${column.label}: giá trị không hợp lệ` };
  if (!text) return { draft: isMultiple(column.type) ? [] : '' };
  if (column.type === 'DATE') {
    const day = parseScheduleDate(value);
    return day ? { draft: day } : invalid;
  }
  if (column.type === 'BOOLEAN') {
    const answer = text.toLowerCase();
    if (answer === 'có') return { draft: 'true' };
    return answer === 'không' ? { draft: 'false' } : invalid;
  }
  if (isMultiple(column.type)) {
    const ids = text
      .split(/[;,\n]/)
      .filter((label) => label.trim())
      .map((label) => optionId(column, label));
    return ids.every((id) => id !== undefined) ? { draft: ids } : invalid;
  }
  if (column.type === 'SELECT' || column.type === 'ENUM') {
    const id = optionId(column, text);
    return id ? { draft: id } : invalid;
  }
  if (isNumeric(column.type) && typeof value === 'number')
    return {
      draft: value.toLocaleString('vi-VN', {
        useGrouping: false,
        maximumFractionDigits: 20,
      }),
    };
  return { draft: text };
}

export function parseScheduleWorkbook(
  workbook: Workbook,
  facilities: Facility[],
  types: readonly CatalogItem[],
  layout: TableColumn[] = [],
  officers?: readonly Officer[],
) {
  const { inputs } = scheduleTemplateColumns(layout);
  const officerIds = new Map(
    officerLabels(officers ?? []).map(({ id, label }) => [
      label.toLowerCase(),
      id,
    ]),
  );
  const sheet = workbook.worksheets[0];
  const columns = new Map<string, number>();
  sheet?.getRow(1).eachCell((cell, column) => {
    const title = cell.text.trim();
    if (title && columns.has(title))
      throw new ScheduleFileError('Tiêu đề cột bị trùng: ' + title);
    columns.set(title, column);
  });
  const dateColumn = columns.get('Ngày kiểm tra');
  const choiceColumn = columns.get('Cơ sở');
  if (
    !sheet ||
    !dateColumn ||
    !['Cơ sở', 'ID cơ sở', 'Mã PC07', 'Tên cơ sở'].some((key) =>
      columns.has(key),
    )
  ) {
    throw new ScheduleFileError(
      'Cần có cột Ngày kiểm tra và ít nhất một cột ID cơ sở, Mã PC07 hoặc Tên cơ sở.',
    );
  }
  const ids = uniqueIndex(facilities, 'id');
  const codes = uniqueIndex(facilities, 'pc07RecordCode');
  const names = uniqueIndex(facilities, 'name');
  const labels = labelIndex(facilities);
  const defaultType = defaultInspectionType(types);
  const typesByName = new Map(
    types.map((item) => [item.name.trim().toLowerCase(), item]),
  );
  const typeError = types.length
    ? 'Loại kiểm tra không hợp lệ. Chọn một trong các loại: ' +
      types.map(({ name }) => '“' + name + '”').join('; ') +
      '.'
    : 'Không có loại kiểm tra đang hiện trong danh mục.';
  const rows: PreviewRow[] = [];
  let skipped = 0;
  sheet.eachRow((row, number) => {
    if (number === 1) return;
    const choice = choiceColumn
      ? row.getCell(choiceColumn).text.trim()
      : undefined;
    if (choice === '') return;
    const cell = row.getCell(dateColumn);
    if (
      cell.value == null ||
      (typeof cell.value === 'string' && !cell.value.trim())
    ) {
      skipped++;
      return;
    }
    if (rows.length >= 500)
      throw new ScheduleFileError(
        'Mỗi lần chỉ được nhập tối đa 500 dòng có ngày kiểm tra.',
      );
    const text = (header: string) => {
      const column = columns.get(header);
      if (!column) return '';
      const target = row.getCell(column);
      if (!target.formula) return target.text.trim();
      return typeof target.result === 'string' ? target.result.trim() : '';
    };
    const id = text('ID cơ sở');
    const code = choice ? '' : text('Mã PC07');
    const name = choice || text('Tên cơ sở');
    let match: Facility | null | undefined;
    if (id) match = ids.get(id);
    else if (choice) {
      match = labels.get(choice.toLowerCase());
      if (match === undefined) match = names.get(choice);
      if (match === undefined) match = codes.get(choice);
    } else match = code ? codes.get(code) : names.get(name);
    const date = parseScheduleDate(cell.value);
    const typeName = text('Loại kiểm tra');
    const option = typeName
      ? typesByName.get(typeName.toLowerCase())
      : defaultType;
    const note = text('Ghi chú');
    const preview: PreviewRow = {
      number,
      facility: match?.name || name || code || '—',
      date: date ? formatDate(date) : cell.text,
      type: option?.name ?? typeName,
    };
    if (!date)
      preview.error = 'Ngày không hợp lệ. Dùng dd/mm/yyyy hoặc yyyy-mm-dd.';
    else if (!option) preview.error = typeError;
    else if (!match)
      preview.error =
        match === null
          ? 'Trùng thông tin cơ sở. Hãy dùng mã PC07 hoặc ID duy nhất.'
          : 'Không tìm thấy cơ sở trong danh sách.';
    else if (note.length > 1000)
      preview.error = 'Ghi chú vượt quá 1.000 ký tự.';
    else {
      const officerName = officers ? text(scheduleHeaders.officer) : '';
      const accountId = officerIds.get(officerName.toLowerCase());
      const draft: CustomDraft = {};
      let problem =
        officerName && !accountId
          ? 'Không tìm thấy cán bộ kiểm tra trong danh sách.'
          : undefined;
      for (const { column, header } of inputs) {
        const index =
          columns.get(header) ?? columns.get(header.replace(/ \*$/, ''));
        const target = index ? row.getCell(index) : undefined;
        const raw = target?.formula ? target.result : target?.value;
        const parsed = draftValue(
          column,
          raw as CellValue,
          raw == null ? '' : String(target?.text ?? '').trim(),
        );
        if ('error' in parsed) problem ??= parsed.error;
        else draft[column.id] = parsed.draft;
      }
      const custom = parseCustomDraft(
        inputs.map(({ column }) => column),
        draft,
      );
      problem ??= custom.error;
      const scheduleValues = Object.fromEntries(
        Object.entries(custom.values).filter(([, value]) => value !== null),
      );
      if (problem) preview.error = problem;
      else
        preview.entry = {
          facilityId: match.id,
          date,
          typeId: option.id,
          ...(note ? { note } : {}),
          ...(accountId ? { accountId } : {}),
          ...(Object.keys(scheduleValues).length ? { scheduleValues } : {}),
        };
    }
    rows.push(preview);
  });
  return { rows, skipped };
}

const reasons: Record<ImportResult['errors'][number]['reason'], string> = {
  unmanaged: 'Cơ sở không thuộc phạm vi quản lý.',
  'facility-unavailable': 'Cơ sở không có trong đợt đang mở.',
  duplicate: 'Trùng lịch kiểm tra trong tệp hoặc lịch đã đăng ký.',
  'invalid-date': 'Ngày kiểm tra không hợp lệ.',
  'type-unavailable': 'Loại kiểm tra này đã ẩn hoặc không còn.',
  'officer-unavailable': 'Không có cán bộ quản lý phù hợp.',
  'invalid-values': 'Giá trị cột bổ sung không hợp lệ.',
};

export function validEntries(rows: PreviewRow[]) {
  return rows.flatMap((row) => (row.entry && !row.error ? [row.entry] : []));
}

export function applyImportErrors(
  rows: PreviewRow[],
  errors: ImportResult['errors'],
) {
  const sent = rows.filter((row) => row.entry && !row.error);
  const messages = new Map<number, string>();
  for (const { index, reason, column } of errors) {
    if (!sent[index])
      throw new ScheduleFileError(
        'Không xác định được dòng lỗi. Vui lòng kiểm tra lại tệp.',
      );
    messages.set(
      sent[index].number,
      column ? `${reasons[reason]} Cột: ${column}.` : reasons[reason],
    );
  }
  return rows.map((row) =>
    messages.has(row.number)
      ? { ...row, error: messages.get(row.number) }
      : row,
  );
}
