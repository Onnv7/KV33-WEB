import type { CustomValueChanges } from '@/features/table-column/types/table-column.types';
import {
  FacilityAppendix,
  ownerTypeMap,
  facilityAppendixMap,
  approvalStatusMap,
  FacilityRecordStatus,
  facilityStatusMap,
} from '@/shared/constants/enum.constant';
import type { GetIndustryListResponse } from '@/features/industry/types/industry-response.types';

export type RawExcelRow = Record<string, unknown>;
type IndustryGroups = GetIndustryListResponse[];

export type ExcelFacilityDraft = ReturnType<typeof parseExcelRow>;

export type ExcelRow = {
  id: number;
  excelRow: number;
  data: ExcelFacilityDraft;
  errors: string[];
  duplicateErrors: string[];
  customValues: CustomValueChanges;
  customDisplay: Record<string, string>;
};

export const FIELD_LABELS: Record<string, string> = {
  name: 'Tên cơ sở',
  ownerType: 'Loại chủ sở hữu',
  pc07RecordCode: 'Mã hồ sơ PC07',
  'commandCenter.code': 'Mã trung tâm chỉ huy',
  streetName: 'Tên đường',
  neighborhood: 'Khu phố',
  ward: 'Phường',
  appendixII: 'Phụ lục II',
  appendixIII: 'Phụ lục III',
  appendixVII: 'Phụ lục VII',
  fireSafetyApprovalStatus: 'Tình trạng thẩm duyệt, nghiệm thu',
  field: 'Lĩnh vực hoạt động',
  industry: 'Ngành nghề hoạt động',
  facilityStatus: 'Trạng thái cơ sở',
};

export const EXPECTED_HEADERS = [
  'Tên cơ sở *',
  'Loại chủ sở hữu *',
  'Mã hồ sơ PC07 *',
  'Mã trung tâm chỉ huy (13 số) *',
  'Tên đường *',
  'Khu phố *',
  'Phường *',
  'Phụ lục II *',
  'Thuộc Phụ lục III? *',
  'Thuộc Phụ lục VII? *',
  'Tình trạng thẩm duyệt, nghiệm thu',
  'Lĩnh vực hoạt động *',
  'Ngành nghề hoạt động *',
  'Trạng thái cơ sở *',
];

export function readText(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }

  return String(value).trim();
}

export function readBoolean(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') {
    return value;
  }

  const normalized = readText(value).toLowerCase();

  if (['true', '1', 'có', 'co', 'yes'].includes(normalized)) {
    return true;
  }

  if (['false', '0', 'không', 'khong', 'no'].includes(normalized)) {
    return false;
  }

  return undefined;
}

export function findEnumValue<T extends string>(
  map: Record<T, string>,
  value: unknown,
): T | undefined {
  const text = readText(value);

  if (!text) return undefined;

  const keys = Object.keys(map) as T[];

  return keys.find((key) => key === text || map[key] === text);
}

export const FIXED_FIELDS = [
  'name',
  'ownerType',
  'pc07RecordCode',
  'commandCenterCode',
  'streetName',
  'neighborhood',
  'ward',
  'appendixII',
  'appendixIII',
  'appendixVII',
  'fireSafetyApprovalStatus',
  'field',
  'industry',
  'facilityStatus',
];

export function mapExcelRowToObject(
  row: unknown[],
  headers: Map<string, number>,
): RawExcelRow {
  return Object.fromEntries(
    FIXED_FIELDS.map((field) => [field, row[headers.get(field)!]]),
  );
}

function getIndustryId(
  fieldValue: unknown,
  industryValue: unknown,
  industryGroups: IndustryGroups,
): string {
  const fieldName = readText(fieldValue);
  const industryName = readText(industryValue);

  if (!fieldName || !industryName) {
    return '';
  }

  const group = industryGroups.find((item) => item.field.name === fieldName);

  if (!group) {
    return '';
  }

  const industry = group.industries.find((item) => item.name === industryName);

  return industry?.id ?? '';
}

export function parseExcelRow(
  raw: RawExcelRow,
  industryGroups: IndustryGroups,
) {
  const ownerType = findEnumValue(ownerTypeMap, raw.ownerType);

  const facilityStatus = findEnumValue(facilityStatusMap, raw.facilityStatus);

  const appendixII = findEnumValue(facilityAppendixMap, raw.appendixII);

  const appendixIII = readBoolean(raw.appendixIII);
  const appendixVII = readBoolean(raw.appendixVII);

  const facilityAppendixList: FacilityAppendix[] = [];

  if (
    appendixII === FacilityAppendix.APPENDIX_2_GROUP_1 ||
    appendixII === FacilityAppendix.APPENDIX_2_GROUP_2
  ) {
    facilityAppendixList.push(appendixII);
  }

  if (appendixIII === true) {
    facilityAppendixList.push(FacilityAppendix.APPENDIX_3);
  }

  if (appendixVII === true) {
    facilityAppendixList.push(FacilityAppendix.APPENDIX_7);
  }

  const approvalStatus = findEnumValue(
    approvalStatusMap,
    raw.fireSafetyApprovalStatus,
  );

  return {
    name: readText(raw.name),
    ownerType,
    pc07RecordCode: readText(raw.pc07RecordCode),
    commandCenter: {
      code: readText(raw.commandCenterCode),
    },
    streetName: readText(raw.streetName),
    neighborhood: readText(raw.neighborhood),
    ward: readText(raw.ward),

    fireSafetyApprovalStatus: appendixIII === true ? approvalStatus : undefined,

    facilityAppendixList: facilityAppendixList,

    fieldId: readText(raw.field),
    industryId: getIndustryId(raw.field, raw.industry, industryGroups),

    facilityStatus,
    facilityRecordStatus: FacilityRecordStatus.NEW,
  };
}
