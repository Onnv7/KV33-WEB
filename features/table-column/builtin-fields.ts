import type {
  ColumnField,
  ColumnFieldChange,
} from './types/table-column.types';

export const defaultFieldMaxLength = 255;

export type FieldDraft = { required: boolean; maxLength: string };
export type FieldDrafts = Record<string, FieldDraft>;

export function fieldDrafts(fields: ColumnField[]): FieldDrafts {
  return Object.fromEntries(
    fields.map((field) => [
      field.key,
      {
        required: field.required,
        maxLength: field.maxLength === null ? '' : String(field.maxLength),
      },
    ]),
  );
}

export function parseFieldDrafts(
  fields: ColumnField[],
  drafts: FieldDrafts,
): { changes: ColumnFieldChange[]; error?: string } {
  const changes: ColumnFieldChange[] = [];
  for (const field of fields) {
    const draft = drafts[field.key];
    const change: ColumnFieldChange = { key: field.key };
    if (
      field.editable.includes('required') &&
      draft.required !== field.required
    )
      change.required = draft.required;
    if (field.editable.includes('maxLength')) {
      const text = draft.maxLength.trim();
      const length = text === '' ? null : Number(text);
      if (
        length !== null &&
        (!/^\d+$/.test(text) || length < 1 || length > defaultFieldMaxLength)
      )
        return {
          changes,
          error: `${field.label}: độ dài tối đa phải từ 1 đến ${defaultFieldMaxLength}.`,
        };
      if ((length ?? defaultFieldMaxLength) !== field.maxLength)
        change.maxLength = length;
    }
    if (Object.keys(change).length > 1) changes.push(change);
  }
  return { changes };
}

export function changedFieldLabels(fields: ColumnField[]): string[] {
  return fields.flatMap((field) => {
    const suffix = fields.length > 1 ? `: ${field.label}` : '';
    const labels: string[] = [];
    if (!field.required) labels.push(`Không bắt buộc${suffix}`);
    if (field.maxLength !== null && field.maxLength !== defaultFieldMaxLength)
      labels.push(`Tối đa ${field.maxLength} ký tự${suffix}`);
    return labels;
  });
}
