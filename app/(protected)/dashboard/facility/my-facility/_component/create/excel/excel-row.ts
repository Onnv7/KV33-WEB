import {
  FacilityAppendix,
  ownerTypeMap,
  facilityAppendixMap,
  approvalStatusMap,
  facilityRecordStatusMap,
  facilityStatusMap,
} from '../../../../../../../../lib/constant/enum.constant';
import type { GetIndustryListResponse } from '../../../../../../../../lib/features/industry/types/industry-response.types';

export type RawExcelRow = Record<string, unknown>;
type IndustryGroups = GetIndustryListResponse[];

export type ExcelFacilityDraft = ReturnType<typeof parseExcelRow>;

export type ExcelRow = {
  id: number;
  excelRow: number;
  data: ExcelFacilityDraft;
  errors: string[];
};

export const FIELD_LABELS: Record<string, string> = {
  name: 'Tên cơ sở',
  ownerType: 'Loại chủ sở hữu',
  pc07RecordCode: 'Mã hồ sơ PC07',
  'commandCenter.code': 'Mã trung tâm chỉ huy',
  isDbDeclared: 'Đã khai báo CSDL trung tâm chỉ huy',
  isTransmissionCommitted: 'Đã cam kết truyền tin',
  hasInstalledTransmission: 'Đã lắp đặt thiết bị truyền tin',
  streetName: 'Tên đường',
  neighborhood: 'Khu phố',
  ward: 'Phường',
  establishedYear: 'Năm thành lập',
  appendixII: 'Phụ lục II',
  appendixIII: 'Phụ lục III',
  appendixVII: 'Phụ lục VII',
  fireSafetyApprovalStatus: 'Tình trạng thẩm duyệt, nghiệm thu',
  field: 'Lĩnh vực hoạt động',
  industry: 'Ngành nghề hoạt động',
  numberOfFloors: 'Số tầng',
  totalArea: 'Tổng diện tích',
  volume: 'Thể tích',
  facilityStatus: 'Trạng thái hoạt động',
  facilityRecordStatus: 'Trạng thái hồ sơ',
};

export const EXPECTED_HEADERS = [
  'Tên cơ sở *',
  'Loại chủ sở hữu *',
  'Mã hồ sơ PC07 *',
  'Mã trung tâm chỉ huy (13 số) *',
  'Đã khai báo CSDL trung tâm chỉ huy?',
  'Đã cam kết truyền tin?',
  'Đã lắp đặt thiết bị truyền tin?',
  'Tên đường *',
  'Khu phố *',
  'Phường *',
  'Năm thành lập *',
  'Phụ lục II *',
  'Thuộc Phụ lục III? *',
  'Thuộc Phụ lục VII? *',
  'Tình trạng thẩm duyệt, nghiệm thu',
  'Lĩnh vực hoạt động *',
  'Ngành nghề hoạt động *',
  'Số tầng *',
  'Tổng diện tích (m²) *',
  'Thể tích (m³) *',
  'Trạng thái hoạt động *',
  'Trạng thái hồ sơ *',
];

// ======================================================
// HELPERS
// ======================================================

export function readText(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }

  return String(value).trim();
}

/**
 * Chỉ chấp nhận dữ liệu số thực sự.
 * Không tự ý loại bỏ chữ hoặc ký tự lạ để biến thành số hợp lệ.
 */
export function readNumber(value: unknown): number {
  if (value === null || value === undefined || value === '') {
    return Number.NaN;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : Number.NaN;
  }

  const text = String(value).trim();

  if (!/^-?\d+(?:[.,]\d+)?$/.test(text)) {
    return Number.NaN;
  }

  const parsed = Number(text.replace(',', '.'));

  return Number.isFinite(parsed) ? parsed : Number.NaN;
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

/**
 * Tìm enum value từ nội dung hiển thị trong Excel.
 *
 * Ví dụ:
 * "Tổ chức" -> OwnerType.ORGANIZATION
 */
export function findEnumValue<T extends string>(
  map: Record<T, string>,
  value: unknown,
): T | undefined {
  const text = readText(value);

  if (!text) return undefined;

  const keys = Object.keys(map) as T[];

  return keys.find((key) => key === text || map[key] === text);
}

export function mapExcelRowToObject(row: unknown[]): RawExcelRow {
  return {
    name: row[0],
    ownerType: row[1],
    pc07RecordCode: row[2],

    commandCenterCode: row[3],
    isDbDeclared: row[4],
    isTransmissionCommitted: row[5],
    hasInstalledTransmission: row[6],

    streetName: row[7],
    neighborhood: row[8],
    ward: row[9],
    establishedYear: row[10],
    appendixII: row[11],
    appendixIII: row[12],
    appendixVII: row[13],
    fireSafetyApprovalStatus: row[14],
    field: row[15],
    industry: row[16],
    numberOfFloors: row[17],
    totalArea: row[18],
    volume: row[19],
    facilityStatus: row[20],
    facilityRecordStatus: row[21],
  };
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

// ======================================================
// PARSE EXCEL ROW
// ======================================================

export function parseExcelRow(
  raw: RawExcelRow,
  industryGroups: IndustryGroups,
) {
  const ownerType = findEnumValue(ownerTypeMap, raw.ownerType);

  const facilityStatus = findEnumValue(facilityStatusMap, raw.facilityStatus);

  const facilityRecordStatus = findEnumValue(
    facilityRecordStatusMap,
    raw.facilityRecordStatus,
  );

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
      isDbDeclared: readBoolean(raw.isDbDeclared),
      isTransmissionCommitted: readBoolean(raw.isTransmissionCommitted),
      hasInstalledTransmission: readBoolean(raw.hasInstalledTransmission),
    },
    streetName: readText(raw.streetName),
    neighborhood: readText(raw.neighborhood),
    ward: readText(raw.ward),
    establishedYear: readNumber(raw.establishedYear),

    fireSafetyApprovalStatus: appendixIII === true ? approvalStatus : undefined,

    facilityAppendixList: facilityAppendixList,

    numberOfFloors: readNumber(raw.numberOfFloors),
    totalArea: readNumber(raw.totalArea),
    volume: readNumber(raw.volume),

    fieldId: readText(raw.field),
    industryId: getIndustryId(raw.field, raw.industry, industryGroups),

    facilityStatus,
    facilityRecordStatus,
  };
}
