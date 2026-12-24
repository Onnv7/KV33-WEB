import {
  facilitySchema,
  type FacilityFormSchema,
} from '../../../../../../../../lib/features/facility/schemas/facility-create.schema';
import {
  FacilityAppendix,
  ownerTypeMap,
  facilityAppendixMap,
  approvalStatusMap,
  facilityRecordStatusMap,
  facilityStatusMap,
} from '../../../../../../../../lib/constant/enum.constant';
import {
  EXPECTED_HEADERS,
  FIELD_LABELS,
  findEnumValue,
  readBoolean,
  readNumber,
  readText,
  type ExcelFacilityDraft,
  type RawExcelRow,
} from './excel-row';

export function validateExcelHeaders(headerRow: unknown[]) {
  if (headerRow.length < EXPECTED_HEADERS.length) {
    throw new Error(
      'File Excel không đúng cấu trúc mẫu. Vui lòng tải lại file mẫu.',
    );
  }

  for (let index = 0; index < EXPECTED_HEADERS.length; index++) {
    // File mẫu cũ dùng tên cột "Trạng thái hoạt động".
    const actual = readText(headerRow[index]).replace(
      'Trạng thái hoạt động',
      'Trạng thái cơ sở',
    );
    const expected = EXPECTED_HEADERS[index];

    if (actual !== expected) {
      throw new Error(
        `Tiêu đề cột ${String.fromCharCode(65 + index)} không đúng. Mong đợi: "${expected}".`,
      );
    }
  }
}

function validateIntegerField(value: unknown, field: string): string[] {
  if (value === null || value === undefined || value === '') {
    return [];
  }

  const number = readNumber(value);

  if (!Number.isFinite(number)) {
    return [`${FIELD_LABELS[field]} chỉ được nhập số.`];
  }

  if (!Number.isInteger(number)) {
    return [`${FIELD_LABELS[field]} phải là số nguyên.`];
  }

  if (number < 0) {
    return [`${FIELD_LABELS[field]} không được nhỏ hơn 0.`];
  }

  return [];
}

function validateDecimalField(value: unknown, field: string): string[] {
  if (value === null || value === undefined || value === '') {
    return [];
  }

  const number = readNumber(value);

  if (!Number.isFinite(number)) {
    return [`${FIELD_LABELS[field]} chỉ được nhập số.`];
  }

  if (number < 0) {
    return [`${FIELD_LABELS[field]} không được nhỏ hơn 0.`];
  }

  return [];
}

function validateNumericFields(raw: RawExcelRow): string[] {
  const errors: string[] = [];

  errors.push(...validateIntegerField(raw.establishedYear, 'establishedYear'));

  errors.push(...validateIntegerField(raw.numberOfFloors, 'numberOfFloors'));

  errors.push(...validateDecimalField(raw.totalArea, 'totalArea'));

  errors.push(...validateDecimalField(raw.volume, 'volume'));

  return errors;
}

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

function validateOptionalBoolean(value: unknown, field: string): string[] {
  const text = readText(value);

  if (!text) return [];

  if (readBoolean(value) === undefined) {
    return [`${FIELD_LABELS[field]} phải nhập Có hoặc Không.`];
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
  // Kiểm tra mã trung tâm chỉ huy
  messages.push(...validateCommandCenterCode(raw.commandCenterCode));

  // Kiểm tra 3 trạng thái Trung tâm chỉ huy
  messages.push(
    ...validateOptionalBoolean(raw.isDbDeclared, 'isDbDeclared'),
    ...validateOptionalBoolean(
      raw.isTransmissionCommitted,
      'isTransmissionCommitted',
    ),
    ...validateOptionalBoolean(
      raw.hasInstalledTransmission,
      'hasInstalledTransmission',
    ),
  );
  // Kiểm tra dữ liệu số
  messages.push(...validateNumericFields(raw));

  messages.push(
    ...validateOptionalBoolean(raw.isDbDeclared, 'isDbDeclared'),
    ...validateOptionalBoolean(
      raw.isTransmissionCommitted,
      'isTransmissionCommitted',
    ),
    ...validateOptionalBoolean(
      raw.hasInstalledTransmission,
      'hasInstalledTransmission',
    ),
  );

  // Kiểm tra chủ sở hữu
  if (!findEnumValue(ownerTypeMap, raw.ownerType)) {
    messages.push(
      'Loại chủ sở hữu không hợp lệ. Vui lòng chọn trong danh sách.',
    );
  }

  // Kiểm tra Phụ lục II
  const appendixII = findEnumValue(facilityAppendixMap, raw.appendixII);

  if (
    appendixII !== FacilityAppendix.APPENDIX_2_GROUP_1 &&
    appendixII !== FacilityAppendix.APPENDIX_2_GROUP_2
  ) {
    messages.push('Phụ lục II không hợp lệ. Vui lòng chọn một trong hai nhóm.');
  }

  // Kiểm tra Phụ lục III
  if (readBoolean(raw.appendixIII) === undefined) {
    messages.push('Phụ lục III phải chọn Có hoặc Không.');
  }

  // Kiểm tra Phụ lục VII
  if (readBoolean(raw.appendixVII) === undefined) {
    messages.push('Phụ lục VII phải chọn Có hoặc Không.');
  }

  // Kiểm tra tình trạng thẩm duyệt
  const belongsToAppendixIII = readBoolean(raw.appendixIII) === true;

  const rawApprovalStatus = readText(raw.fireSafetyApprovalStatus);

  const approvalStatus = findEnumValue(
    approvalStatusMap,
    raw.fireSafetyApprovalStatus,
  );

  if (belongsToAppendixIII) {
    // Thuộc Phụ lục III thì bắt buộc chọn tình trạng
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
    // Không thuộc Phụ lục III thì không được có tình trạng thẩm duyệt
    if (rawApprovalStatus) {
      messages.push(
        'Cơ sở không thuộc Phụ lục III nên không được chọn tình trạng thẩm duyệt, nghiệm thu.',
      );
    }
  }

  // Kiểm tra trạng thái cơ sở
  if (!findEnumValue(facilityStatusMap, raw.facilityStatus)) {
    messages.push(
      'Trạng thái cơ sở không hợp lệ. Vui lòng chọn trong danh sách.',
    );
  }

  // Kiểm tra trạng thái hồ sơ
  if (!findEnumValue(facilityRecordStatusMap, raw.facilityRecordStatus)) {
    messages.push(
      'Trạng thái hồ sơ không hợp lệ. Vui lòng chọn trong danh sách.',
    );
  }
  return [...new Set(messages)];
}

export function isValidFacilityDraft(
  data: ExcelFacilityDraft,
): data is ExcelFacilityDraft & FacilityFormSchema {
  return facilitySchema.safeParse(data).success;
}
