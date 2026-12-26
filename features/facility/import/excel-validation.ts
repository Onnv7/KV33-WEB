import {
  facilitySchema,
  type FacilityFormSchema,
} from '@/features/facility/schemas/facility-create.schema';
import {
  FacilityAppendix,
  ownerTypeMap,
  facilityAppendixMap,
  approvalStatusMap,
  facilityStatusMap,
} from '@/shared/constants/enum.constant';
import {
  FIELD_LABELS,
  findEnumValue,
  readBoolean,
  readText,
  type ExcelFacilityDraft,
  type RawExcelRow,
} from './excel-row';

function validateCommandCenterCode(value: unknown): string[] {
  const text = readText(value);

  if (!text) {
    return ['Mã trung tâm chỉ huy không được để trống.'];
  }

  if (!/^\d{13}$/.test(text)) {
    return ['Mã trung tâm chỉ huy phải gồm đúng 13 chữ số.'];
  }

  return [];
}

export function validateExcelRow(
  raw: RawExcelRow,
  data: ExcelFacilityDraft,
): string[] {
  const messages: string[] = [];

  const result = facilitySchema.safeParse(data);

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
  messages.push(...validateCommandCenterCode(raw.commandCenterCode));

  if (!findEnumValue(ownerTypeMap, raw.ownerType)) {
    messages.push(
      'Loại chủ sở hữu không hợp lệ. Vui lòng chọn trong danh sách.',
    );
  }

  const appendixII = findEnumValue(facilityAppendixMap, raw.appendixII);

  if (
    appendixII !== FacilityAppendix.APPENDIX_2_GROUP_1 &&
    appendixII !== FacilityAppendix.APPENDIX_2_GROUP_2
  ) {
    messages.push('Phụ lục II không hợp lệ. Vui lòng chọn một trong hai nhóm.');
  }

  if (readBoolean(raw.appendixIII) === undefined) {
    messages.push('Phụ lục III phải chọn Có hoặc Không.');
  }

  if (readBoolean(raw.appendixVII) === undefined) {
    messages.push('Phụ lục VII phải chọn Có hoặc Không.');
  }

  const belongsToAppendixIII = readBoolean(raw.appendixIII) === true;

  const rawApprovalStatus = readText(raw.fireSafetyApprovalStatus);

  const approvalStatus = findEnumValue(
    approvalStatusMap,
    raw.fireSafetyApprovalStatus,
  );

  if (belongsToAppendixIII) {
    if (!rawApprovalStatus) {
      messages.push(
        'Cơ sở thuộc Phụ lục III nên phải chọn tình trạng thẩm duyệt, nghiệm thu.',
      );
    } else if (!approvalStatus) {
      messages.push(
        'Tình trạng thẩm duyệt, nghiệm thu không hợp lệ. Vui lòng chọn trong danh sách.',
      );
    }
  } else {
    if (rawApprovalStatus) {
      messages.push(
        'Cơ sở không thuộc Phụ lục III nên không được chọn tình trạng thẩm duyệt, nghiệm thu.',
      );
    }
  }

  if (!findEnumValue(facilityStatusMap, raw.facilityStatus)) {
    messages.push(
      'Trạng thái cơ sở không hợp lệ. Vui lòng chọn trong danh sách.',
    );
  }
  return [...new Set(messages)];
}

export function isValidFacilityDraft<T extends ExcelFacilityDraft>(
  data: T,
): data is T & FacilityFormSchema {
  return facilitySchema.safeParse(data).success;
}
