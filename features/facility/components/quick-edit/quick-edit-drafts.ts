import type { IndustryFieldType } from '@/features/industry/types/industry.types';
import { arrangeColumns } from '@/features/table-column/arrange-columns';
import {
  customDraft,
  editableColumns,
  customValueText,
  parseCustomDraft,
} from '@/features/table-column/custom-values';
import type {
  ColumnGroup,
  ColumnType,
  CustomValue,
  TableColumn,
} from '@/features/table-column/types/table-column.types';
import { facilityRoleColumn } from '../../facility-column-rules';
import { facilityFieldRules } from '../../facility-field-rules';
import { createFacilitySchema } from '../../schemas/facility-create.schema';
import type {
  BatchUpdateFacilityRequest,
  QuickEditChanges,
} from '../../types/facility-request.types';
import type { FacilityInRowType } from '../../types/facility.types';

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
  | 'select'
  | 'multi';

type BaseColumn = {
  id: string;
  label: string;
  width: number;
  editor?: Editor;
  location?: boolean;
  options?: Option[];
  selectedLabel?: (row: FacilityInRowType) => string | undefined;
  read: (row: FacilityInRowType) => string;
  value?: (
    row: FacilityInRowType,
    draft: RowDraft | undefined,
    pickedField: string | undefined,
  ) => string;
  choices?: (
    row: FacilityInRowType,
    draft: RowDraft | undefined,
    pickedField: string | undefined,
  ) => Option[];
  parse?: (raw: string) => CellValue;
  required?: boolean;
  unavailable?: (
    row: FacilityInRowType,
    draft: RowDraft | undefined,
  ) => string | undefined;
};

export type QuickEditColumn = BaseColumn &
  (
    | { kind: 'builtin'; key: BuiltinKey }
    | { kind: 'custom'; key: string }
    | { kind: 'status' }
    | { kind: 'field' }
    | { kind: 'readonly' }
  );

type CellValue =
  | { value: CustomValue | null; error?: never }
  | { error: string; value?: never };
type CellEdit = CellValue & { raw: string; column: QuickEditColumn };
export type RowDraft = ReadonlyMap<string, CellEdit>;

export type DraftTable = {
  rows: ReadonlyMap<string, RowDraft>;
  fields: ReadonlyMap<string, string>;
  changedCount: number;
  invalidCount: number;
  rowErrors: ReadonlyMap<string, string>;
};

export function emptyDraftTable(): DraftTable {
  return {
    rows: new Map(),
    fields: new Map(),
    changedCount: 0,
    invalidCount: 0,
    rowErrors: new Map(),
  };
}

const approvalAppendix = 'APPENDIX_3';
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
  MULTI_SELECT: 'multi',
  MULTI_DROPLIST: 'multi',
};

const multiSeparator = ',';

function multiIds(raw: string, options: TableColumn['options']) {
  return raw
    .split(/[,;\n]/)
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => {
      const lower = token.toLocaleLowerCase('vi');
      return (
        options.find(
          ({ id, label }) =>
            id === token || label.toLocaleLowerCase('vi') === lower,
        )?.id ?? token
      );
    });
}

function selectOptions(options: Option[], required: boolean) {
  return required ? options : [noSelection, ...options];
}

export function industryFields(industryData: IndustryFieldType[]) {
  return new Map(
    industryData.flatMap(({ field, industries }) =>
      industries.map(({ id }) => [id, field] as const),
    ),
  );
}

export function quickEditColumns(
  layout: TableColumn[],
  groups: ColumnGroup[],
  industryData: IndustryFieldType[],
  wardOptions: Option[],
): QuickEditColumn[] {
  const fieldByIndustry = industryFields(industryData);
  const fieldOptions = industryData.map(({ field }) => ({
    value: field.id,
    label: field.name,
  }));
  const optionsByField = new Map(
    industryData.map(({ field, industries }) => [
      field.id,
      industries.map(({ id, name }) => ({ value: id, label: name })),
    ]),
  );
  const industryOptions = [...optionsByField.values()].flat();
  const rowField = (
    row: FacilityInRowType,
    draft: RowDraft | undefined,
    pickedField: string | undefined,
  ) => {
    const industryId = draft?.get('industry')?.raw ?? row.industry?.id;
    if (!industryId) return pickedField ?? row.field?.id ?? '';
    return fieldByIndustry.get(industryId)?.id ?? row.field?.id ?? '';
  };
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

  const appendix = facilityRoleColumn(layout, 'appendix');
  const approvalScoped = Boolean(
    appendix?.type === 'MULTI_DROPLIST' &&
    appendix.options.some(
      ({ id, hidden }) => id === approvalAppendix && !hidden,
    ),
  );
  const inApprovalScope = (row: FacilityInRowType, draft?: RowDraft) => {
    if (!appendix) return true;
    const edited = draft?.get(appendix.id);
    const ids = edited
      ? multiIds(edited.raw, appendix.options)
      : (row.customValues?.[appendix.id] ?? []);
    return Array.isArray(ids) && ids.includes(approvalAppendix);
  };
  const custom = editableColumns(layout).flatMap(
    (column): QuickEditColumn[] => {
      const editor = column.type ? customEditors[column.type] : undefined;
      const scoped = approvalScoped && column.role === 'approval';
      const options =
        editor === 'select' || editor === 'multi'
          ? selectOptions(
              column.options
                .filter(({ hidden }) => !hidden)
                .map(({ id, label }) => ({ value: id, label })),
              column.required && editor === 'select' && !scoped,
            )
          : undefined;
      const singleColumn = [column];
      return [
        {
          id: column.id,
          key: column.id,
          kind: 'custom',
          location: column.type === 'LOCATION',
          label: column.label,
          required: column.required && !scoped,
          width:
            editor === 'checkbox'
              ? 140
              : editor === 'datetime-local' ||
                  editor === 'longText' ||
                  editor === 'multi'
                ? 240
                : 192,
          unavailable: scoped
            ? (row, draft) =>
                inApprovalScope(row, draft)
                  ? undefined
                  : 'Không thuộc diện thẩm duyệt, nghiệm thu'
            : undefined,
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
            if (Array.isArray(raw)) return raw.join(multiSeparator);
            return typeof raw === 'string' ? raw : '';
          },
          parse: editor
            ? (raw) => {
                const { values, error } = parseCustomDraft(singleColumn, {
                  [column.id]:
                    editor === 'multi' ? multiIds(raw, column.options) : raw,
                });
                return error ? { error } : { value: values[column.id] };
              }
            : undefined,
        },
      ];
    },
  );

  const industry = builtin(
    'industryId',
    'Ngành nghề',
    240,
    (row) => row.industry?.id,
    shape.industryId,
    'select',
    selectOptions(industryOptions, rules.industryId.required),
    (row) => row.industry?.name,
  );
  const builtins: QuickEditColumn[] = [
    builtin('name', 'Tên cơ sở', 272, (row) => row.name, shape.name),
    {
      id: 'facilityRecordStatus',
      kind: 'status',
      label: 'Trạng thái hồ sơ',
      width: 164,
      read: () => '',
    },
    {
      ...builtin(
        'pc07RecordCode',
        'Mã PC07',
        168,
        (row) => row.pc07RecordCode,
        shape.pc07RecordCode,
      ),
      id: 'pc07Code',
    },
    {
      ...builtin(
        'commandCenter',
        'Mã Trung tâm chỉ huy',
        180,
        (row) => row.commandCenter.code,
        shape.commandCenter.shape.code,
      ),
      id: 'commandCenterCode',
    },
    builtin(
      'streetName',
      'Số nhà, đường',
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
    {
      id: 'field',
      kind: 'field',
      label: 'Lĩnh vực',
      width: 200,
      editor: 'select',
      options: fieldOptions,
      selectedLabel: (row) => row.field?.name,
      read: (row) => row.field?.id ?? '',
      value: rowField,
    },
    {
      ...industry,
      id: 'industry',
      choices: (row, draft, pickedField) => {
        const fieldId = rowField(row, draft, pickedField);
        return selectOptions(
          fieldId ? (optionsByField.get(fieldId) ?? []) : industryOptions,
          rules.industryId.required,
        );
      },
    },
    {
      id: 'managementOfficer',
      kind: 'readonly',
      label: 'Cán bộ quản lý',
      width: 180,
      read: (row) => row.managementOfficer ?? '',
    },
  ];
  const columns = new Map(
    [...builtins, ...custom].map((column) => [column.id, column]),
  );
  return arrangeColumns<FacilityInRowType>(
    builtins.map(({ id, label }) => ({ id, header: label })),
    layout,
    [],
    groups,
  ).flatMap(({ id, header }) => {
    const column = columns.get(id);
    return column ? [{ ...column, label: header }] : [];
  });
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
    ...previous,
    rows: drafts,
    changedCount,
    invalidCount,
    rowErrors: rowErrors ?? previous.rowErrors,
  };
}

export function pickField(
  previous: DraftTable,
  row: FacilityInRowType,
  industry: QuickEditColumn,
  fieldByIndustry: ReturnType<typeof industryFields>,
  fieldId: string,
): DraftTable {
  const industryId =
    previous.rows.get(row.id)?.get(industry.id)?.raw ?? row.industry?.id;
  const owner =
    industryId &&
    (fieldByIndustry.get(industryId)?.id ??
      (industryId === row.industry?.id ? row.field?.id : undefined));
  const next =
    industryId && owner !== fieldId
      ? updateDrafts(previous, [row], industry, [''])
      : previous;
  return { ...next, fields: new Map(next.fields).set(row.id, fieldId) };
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
  fieldByIndustry: ReturnType<typeof industryFields>,
  industryLabels: ReadonlyMap<string, string>,
): FacilityInRowType {
  const next = { ...row, ...changes };
  if (industryId !== undefined) {
    next.industry = industryId
      ? { id: industryId, name: industryLabels.get(industryId) ?? industryId }
      : null;
    const field = industryId ? fieldByIndustry.get(industryId) : undefined;
    next.field = field ? { id: field.id, name: field.name } : null;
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
