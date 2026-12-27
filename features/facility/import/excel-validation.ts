import { createFacilitySchema } from '@/features/facility/schemas/facility-create.schema';
import type { FacilityFieldRules } from '../facility-field-rules';
import {
  FIELD_LABELS,
  readText,
  type ExcelFacilityDraft,
  type RawExcelRow,
} from './excel-row';

function validateCommandCenterCode(
  value: unknown,
  required: boolean,
): string[] {
  const text = readText(value);

  if (!text) {
    return required ? ['Mã trung tâm chỉ huy không được để trống.'] : [];
  }

  if (!/^\d{13}$/.test(text)) {
    return ['Mã trung tâm chỉ huy phải gồm đúng 13 chữ số.'];
  }

  return [];
}

export function validateExcelRow(
  raw: RawExcelRow,
  data: ExcelFacilityDraft,
  rules: FacilityFieldRules,
): string[] {
  const messages: string[] = [];

  const result = createFacilitySchema(rules).safeParse(data);

  if (!result.success) {
    messages.push(
      ...result.error.issues.map((issue) => {
        const path = issue.path.join('.');
        const label =
          FIELD_LABELS[path] ?? FIELD_LABELS[String(issue.path[0])] ?? path;

        return `${label}: ${issue.message}`;
      }),
    );
  }
  messages.push(
    ...validateCommandCenterCode(
      raw.commandCenterCode,
      rules.commandCenterCode.required,
    ),
  );

  if (
    !rules.industryId.required &&
    readText(raw.industry) &&
    !data.industryId
  ) {
    messages.push(
      'Ngành nghề hoạt động không hợp lệ. Vui lòng chọn trong danh sách của lĩnh vực.',
    );
  }
  return [...new Set(messages)];
}
