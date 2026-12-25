import type { CellValue, Workbook } from 'exceljs';
import type { FacilityItemType } from '@/features/facility/types/facility-response.types';
import type { ImportEntry, ImportResult } from './inspection.types';
import { inspectionTypeLabels, inspectionTypeOptions } from './labels';
import { formatIsoDateVi } from './schedule-month';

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

export function parseScheduleDate(value: CellValue) {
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

function uniqueIndex(items: Facility[], field: keyof Facility) {
  const index = new Map<string, Facility | null>();
  for (const item of items) {
    const key = item[field]?.trim();
    if (key) index.set(key, index.has(key) ? null : item);
  }
  return index;
}

export function parseScheduleWorkbook(
  workbook: Workbook,
  facilities: Facility[],
) {
  const sheet = workbook.worksheets[0];
  const columns = new Map<string, number>();
  sheet?.getRow(1).eachCell((cell, column) => {
    const title = cell.text.trim();
    if (title && columns.has(title))
      throw new ScheduleFileError('Tiêu đề cột bị trùng: ' + title);
    columns.set(title, column);
  });
  const dateColumn = columns.get('Ngày kiểm tra');
  if (
    !sheet ||
    !dateColumn ||
    !['ID cơ sở', 'Mã PC07', 'Tên cơ sở'].some((key) => columns.has(key))
  ) {
    throw new ScheduleFileError(
      'Cần có cột Ngày kiểm tra và ít nhất một cột ID cơ sở, Mã PC07 hoặc Tên cơ sở.',
    );
  }
  const ids = uniqueIndex(facilities, 'id');
  const codes = uniqueIndex(facilities, 'pc07RecordCode');
  const names = uniqueIndex(facilities, 'name');
  const rows: PreviewRow[] = [];
  let skipped = 0;
  sheet.eachRow((row, number) => {
    if (number === 1) return;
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
      return column ? row.getCell(column).text.trim() : '';
    };
    const id = text('ID cơ sở');
    const code = text('Mã PC07');
    const name = text('Tên cơ sở');
    const match = id ? ids.get(id) : code ? codes.get(code) : names.get(name);
    const date = parseScheduleDate(cell.value);
    const type = text('Loại kiểm tra') || inspectionTypeLabels.PERIODIC;
    const option = inspectionTypeOptions.find((item) => item.label === type);
    const note = text('Ghi chú');
    const preview: PreviewRow = {
      number,
      facility: match?.name || name || code || '—',
      date: date ? formatIsoDateVi(date) : cell.text,
      type,
    };
    if (!date)
      preview.error = 'Ngày không hợp lệ. Dùng dd/mm/yyyy hoặc yyyy-mm-dd.';
    else if (!option) preview.error = 'Loại kiểm tra không hợp lệ.';
    else if (!match)
      preview.error =
        match === null
          ? 'Trùng thông tin cơ sở. Hãy dùng mã PC07 hoặc ID duy nhất.'
          : 'Không tìm thấy cơ sở trong danh sách.';
    else if (note.length > 1000)
      preview.error = 'Ghi chú vượt quá 1.000 ký tự.';
    else
      preview.entry = {
        facilityId: match.id,
        date,
        type: option.value,
        ...(note ? { note } : {}),
      };
    rows.push(preview);
  });
  return { rows, skipped };
}

const reasons: Record<ImportResult['errors'][number]['reason'], string> = {
  unmanaged: 'Cơ sở không thuộc phạm vi quản lý.',
  'facility-unavailable': 'Cơ sở không có trong đợt đang mở.',
  duplicate: 'Trùng lịch kiểm tra trong tệp hoặc lịch đã đăng ký.',
  'invalid-date': 'Ngày kiểm tra không hợp lệ.',
  'officer-unavailable': 'Không có cán bộ quản lý phù hợp.',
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
  for (const { index, reason } of errors) {
    if (!sent[index])
      throw new ScheduleFileError(
        'Không xác định được dòng lỗi. Vui lòng kiểm tra lại tệp.',
      );
    messages.set(sent[index].number, reasons[reason]);
  }
  return rows.map((row) =>
    messages.has(row.number)
      ? { ...row, error: messages.get(row.number) }
      : row,
  );
}
