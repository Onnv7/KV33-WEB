import {
  customDraft,
  customValueText,
  parseCustomDraft,
} from '@/features/table-column/custom-values';
import type {
  ColumnType,
  CustomValue,
  TableColumn,
} from '@/features/table-column/types/table-column.types';
import { facilityFormColumns } from '../../facility-column-rules';
import { facilityFieldRules } from '../../facility-field-rules';
import { createFacilitySchema } from '../../schemas/facility-create.schema';
import type {
  BatchUpdateFacilityRequest,
  QuickEditChanges,
} from '../../types/facility-request.types';
import type { FacilityInRowType } from '../../types/facility.types';
import { wardOptions } from '../../wards';

type BuiltinKey = Exclude<keyof QuickEditChanges, 'customValues'>;
type Option = { value: string; label: string };
type Editor =
  | 'text'
  | 'number'
  | 'longText'
  | 'date'
  | 'datetime-local'
  | 'time'
  | 'checkbox'
  | 'select';

type BaseColumn = {
  id: string;
  label: string;
  width: number;
  editor?: Editor;
  options?: Option[];
  selectedLabel?: (row: FacilityInRowType) => string | undefined;
  read: (row: FacilityInRowType) => string;
  parse?: (raw: string) => CellValue;
  required?: boolean;
};

export type QuickEditColumn = BaseColumn &
  (
    | { kind: 'builtin'; key: BuiltinKey }
    | { kind: 'custom'; key: string }
    | { kind: 'status' }
  );

type CellValue =
  | { value: CustomValue | null; error?: never }
  | { error: string; value?: never };
type CellEdit = CellValue & { raw: string; column: QuickEditColumn };
export type RowDraft = ReadonlyMap<string, CellEdit>;

export type DraftTable = {
  rows: ReadonlyMap<string, RowDraft>;
  changedCount: number;
  invalidCount: number;
  rowErrors: ReadonlyMap<string, string>;
};

export function emptyDraftTable(): DraftTable {
  return {
    rows: new Map(),
    changedCount: 0,
    invalidCount: 0,
    rowErrors: new Map(),
  };
}

const noSelection = { value: '', label: 'Chưa chọn' };
const customEditors: Partial<Record<ColumnType, Editor>> = {
  TEXT: 'text',
  LONG_TEXT: 'longText',
  PHONE: 'text',
  EMAIL: 'text',
  URL: 'text',
  LOCATION: 'text',
  INTEGER: 'number',
  NUMBER: 'number',
  MONEY: 'number',
  PERCENT: 'number',
  DATE: 'date',
  DATETIME: 'datetime-local',
  TIME: 'time',
  BOOLEAN: 'checkbox',
  SELECT: 'select',
  ENUM: 'select',
};

function selectOptions(options: Option[], required: boolean) {
  return required ? options : [noSelection, ...options];
}

export function quickEditColumns(
  layout: TableColumn[],
  industryOptions: Option[],
): QuickEditColumn[] {
  const rules = facilityFieldRules(layout);
  const { shape } = createFacilitySchema(rules);
  const builtin = (
    key: BuiltinKey,
    label: string,
    width: number,
    reader: (row: FacilityInRowType) => string | null | undefined,
    schema: {
      safeParse: (
        raw: string,
      ) =>
        | { success: true; data: string | null }
        | { success: false; error: { issues: { message: string }[] } };
    },
    editor: Editor = 'text',
    options?: Option[],
    selectedLabel?: BaseColumn['selectedLabel'],
  ): QuickEditColumn => ({
    kind: 'builtin',
    key,
    id: key,
    label,
    width,
    editor,
    options,
    selectedLabel,
    required:
      rules[key === 'commandCenter' ? 'commandCenterCode' : key].required,
    read: (row) => reader(row) ?? '',
    parse: (raw) => {
      const result = schema.safeParse(raw);
      return result.success
        ? { value: result.data }
        : { error: result.error.issues[0].message };
    },
  });

  const custom = facilityFormColumns(layout, {}).flatMap(
    (column): QuickEditColumn[] => {
      if (
        column.role === 'appendix2' ||
        column.role === 'appendix' ||
        column.role === 'approval'
      )
        return [];

      const editor = column.type ? customEditors[column.type] : undefined;
      const options =
        editor === 'select'
          ? selectOptions(
              column.options
                .filter(({ hidden }) => !hidden)
                .map(({ id, label }) => ({ value: id, label })),
              column.required,
            )
          : undefined;
      const singleColumn = [column];
      return [
        {
          id: 'custom:' + column.id,
          key: column.id,
          kind: 'custom',
          label: column.label,
          required: column.required,
          width:
            editor === 'checkbox'
              ? 140
              : editor === 'datetime-local' || editor === 'longText'
                ? 240
                : 192,
          editor,
          options,
          selectedLabel:
            editor === 'select'
              ? (row) =>
                  column.options.find(
                    ({ id, hidden }) =>
                      hidden && id === row.customValues?.[column.id],
                  )?.label
              : undefined,
          read: (row) => {
            if (!editor)
              return customValueText(column, row.customValues?.[column.id]);
            const raw = customDraft(singleColumn, row.customValues)[column.id];
            return typeof raw === 'string' ? raw : '';
          },
          parse: editor
            ? (raw) => {
                const { values, error } = parseCustomDraft(singleColumn, {
                  [column.id]: raw,
                });
                return error ? { error } : { value: values[column.id] };
              }
            : undefined,
        },
      ];
    },
  );

  return [
    builtin('name', 'Tên cơ sở', 272, (row) => row.name, shape.name),
    builtin(
      'pc07RecordCode',
      'Mã hồ sơ PC07',
      168,
      (row) => row.pc07RecordCode,
      shape.pc07RecordCode,
    ),
    builtin(
      'commandCenter',
      'Mã trung tâm chỉ huy',
      180,
      (row) => row.commandCenter.code,
      shape.commandCenter.shape.code,
    ),
    builtin(
      'streetName',
      'Tên đường',
      192,
      (row) => row.streetName,
      shape.streetName,
    ),
    builtin(
      'neighborhood',
      'Khu phố',
      152,
      (row) => row.neighborhood,
      shape.neighborhood,
    ),
    builtin(
      'ward',
      'Phường',
      160,
      (row) => row.ward,
      shape.ward,
      'select',
      selectOptions(wardOptions, rules.ward.required),
      (row) => row.ward ?? undefined,
    ),
    builtin(
      'industryId',
      'Ngành nghề',
      240,
      (row) => row.industry?.id,
      shape.industryId,
      'select',
      selectOptions(industryOptions, rules.industryId.required),
      (row) => row.industry?.name,
    ),
    ...custom,
    {
      id: 'recordStatus',
      kind: 'status',
      label: 'Trạng thái hồ sơ',
      width: 164,
      read: () => '',
    },
  ];
}

export const requiredMessage = 'Vui lòng nhập giá trị bắt buộc.';

export function cellError(
  row: FacilityInRowType,
  column: QuickEditColumn,
  draft: RowDraft | undefined,
) {
  const change = draft?.get(column.id);
  if (change?.error) return change.error;
  if (!draft || !column.required || !column.parse) return undefined;
  const raw = change?.raw ?? column.read(row);
  return raw.trim() === '' ? requiredMessage : undefined;
}

export function countMissingRequired(
  rows: readonly FacilityInRowType[],
  columns: readonly QuickEditColumn[],
  drafts: DraftTable,
) {
  let count = 0;
  for (const row of rows) {
    const draft = drafts.rows.get(row.id);
    if (!draft) continue;
    for (const column of columns) {
      if (!draft.get(column.id)?.error && cellError(row, column, draft))
        count += 1;
    }
  }
  return count;
}

export function canPaste(column: QuickEditColumn) {
  return (
    column.editor === 'text' ||
    column.editor === 'number' ||
    column.editor === 'longText'
  );
}

export function pasteLines(text: string, remainingRows: number) {
  const lines = text.split(/\r\n|\n|\r/);
  if (lines.length === 1) return [];
  if (lines.at(-1) === '') lines.pop();
  return lines.slice(0, remainingRows);
}

export function updateDrafts(
  previous: DraftTable,
  rows: readonly FacilityInRowType[],
  column: QuickEditColumn,
  values: string[],
): DraftTable {
  const parse = column.parse;
  if (!parse) return previous;

  const drafts = new Map(previous.rows);
  let changedCount = previous.changedCount;
  let invalidCount = previous.invalidCount;
  let rowErrors: Map<string, string> | undefined;

  values.forEach((raw, index) => {
    const row = rows[index];
    if (!row) return;
    const original = column.read(row);
    const parsed = parse(raw);
    const baseline = parse(original);
    const match =
      raw === original ||
      (!parsed.error && !baseline.error && parsed.value === baseline.value);
    const before = drafts.get(row.id)?.get(column.id);
    if (match && !before) return;

    const draft = new Map(drafts.get(row.id));
    if (before) {
      changedCount -= 1;
      if (before.error) invalidCount -= 1;
    }
    if (match) {
      draft.delete(column.id);
    } else {
      draft.set(column.id, { ...parsed, raw, column });
      changedCount += 1;
      if (parsed.error) invalidCount += 1;
    }

    if (draft.size > 0) {
      drafts.set(row.id, draft);
    } else {
      drafts.delete(row.id);
      if (previous.rowErrors.has(row.id)) {
        rowErrors ??= new Map(previous.rowErrors);
        rowErrors.delete(row.id);
      }
    }
  });
  return {
    rows: drafts,
    changedCount,
    invalidCount,
    rowErrors: rowErrors ?? previous.rowErrors,
  };
}

export function batchChanges(drafts: DraftTable): BatchUpdateFacilityRequest {
  const items: BatchUpdateFacilityRequest['items'] = [];
  for (const [facilityId, draft] of drafts.rows) {
    const changes: QuickEditChanges = {};
    for (const { column, value, error } of draft.values()) {
      if (error || value === undefined) continue;
      if (column.kind === 'custom') {
        (changes.customValues ??= {})[column.key] = value;
      } else if (column.kind === 'builtin') {
        const text = typeof value === 'string' ? value : null;
        if (column.key === 'commandCenter')
          changes.commandCenter = { code: text };
        else if (column.key === 'name') changes.name = text ?? '';
        else changes[column.key] = text;
      }
    }
    if (Object.keys(changes).length > 0) items.push({ facilityId, changes });
  }
  return { items };
}

export function applySavedChanges(
  row: FacilityInRowType,
  { industryId, customValues, ...changes }: QuickEditChanges,
  industryLabels: ReadonlyMap<string, string>,
): FacilityInRowType {
  const next = { ...row, ...changes };
  if (industryId !== undefined) {
    next.industry = industryId
      ? { id: industryId, name: industryLabels.get(industryId) ?? industryId }
      : null;
  }
  if (customValues) {
    const values = { ...row.customValues };
    for (const [key, value] of Object.entries(customValues)) {
      if (value === null) delete values[key];
      else values[key] = value;
    }
    next.customValues = values;
  }
  return next;
}
