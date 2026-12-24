'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import * as XLSX from 'xlsx';

import {
  Download,
  FileSpreadsheet,
  FileUp,
  Trash2,
  AlertCircle,
  X,
} from 'lucide-react';

import {
  facilitySchema,
  type FacilityFormSchema,
} from '../../../../../../../lib/features/facility/schemas/facility-create.schema';

import {
  FacilityAppendix,
  FireSafetyApprovalStatus,
  ownerTypeMap,
  facilityAppendixMap,
  approvalStatusMap,
  facilityRecordStatusMap,
  facilityStatusMap,
} from '../../../../../../../lib/constant/enum.constant';

import { industryApi } from '../../../../../../../api/industry.api';
import { excelService } from '../../../../../../../lib/features/excel/excel.service';
import { useToast } from '../../../../../../../lib/hooks/useContext/toast/use-toast';
import { facilityService } from '../../../../../../../lib/features/facility/facility.service';

// ======================================================
// TYPES
// ======================================================

type ExcelFacilityDraft = ReturnType<typeof parseExcelRow>;

type ExcelRow = {
  id: number;
  excelRow: number;
  data: ExcelFacilityDraft;
  errors: string[];
};

type RawExcelRow = Record<string, unknown>;

type IndustryGroups = Awaited<ReturnType<typeof industryApi.getIndustryList>>;

// ======================================================
// CONSTANTS
// ======================================================

const FIELD_LABELS: Record<string, string> = {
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

const EXPECTED_HEADERS = [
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

function readText(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }

  return String(value).trim();
}

/**
 * Chỉ chấp nhận dữ liệu số thực sự.
 * Không tự ý loại bỏ chữ hoặc ký tự lạ để biến thành số hợp lệ.
 */
function readNumber(value: unknown): number {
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

function readBoolean(value: unknown): boolean | undefined {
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
function findEnumValue<T extends string>(
  map: Record<T, string>,
  value: unknown,
): T | undefined {
  const text = readText(value);

  if (!text) return undefined;

  const keys = Object.keys(map) as T[];

  return keys.find((key) => key === text || map[key] === text);
}

function mapExcelRowToObject(row: unknown[]): RawExcelRow {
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

function parseExcelRow(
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

// ======================================================
// VALIDATION
// ======================================================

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
function validateExcelRow(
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

  // Kiểm tra trạng thái hoạt động
  if (!findEnumValue(facilityStatusMap, raw.facilityStatus)) {
    messages.push(
      'Trạng thái hoạt động không hợp lệ. Vui lòng chọn trong danh sách.',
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

function isValidFacilityDraft(
  data: ExcelFacilityDraft,
): data is ExcelFacilityDraft & FacilityFormSchema {
  return facilitySchema.safeParse(data).success;
}

// ======================================================
// COMPONENT
// ======================================================
type ExcelCreateTabProps = {
  batchId: string;
};
export function ExcelCreateTab({ batchId }: ExcelCreateTabProps) {
  const { success, warning } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = useState('');
  const [rows, setRows] = useState<ExcelRow[]>([]);
  const [isReading, setIsReading] = useState(false);

  const [result, setResult] = useState<{
    success: number;
    failed: number;
  } | null>(null);

  const [fileError, setFileError] = useState('');

  const validCount = rows.filter((row) => row.errors.length === 0).length;

  const invalidCount = rows.length - validCount;

  // ======================================================
  // DOWNLOAD TEMPLATE
  // ======================================================

  const handleDownloadTemplate = async () => {
    try {
      const industryGroups = await industryApi.getIndustryList();

      await excelService.downloadFacilityTemplate(industryGroups);

      success({
        title: 'Tải biểu mẫu thành công',
        message: 'Đã tạo file Excel mẫu.',
      });
    } catch (err) {
      console.error('Download template error:', err);

      warning({
        title: 'Không thể tải biểu mẫu',
        message: 'Vui lòng thử lại.',
      });
    }
  };

  // ======================================================
  // CHECK EXCEL HEADERS
  // ======================================================

  const validateExcelHeaders = (headerRow: unknown[]) => {
    if (headerRow.length < EXPECTED_HEADERS.length) {
      throw new Error(
        'File Excel không đúng cấu trúc mẫu. Vui lòng tải lại file mẫu.',
      );
    }

    for (let index = 0; index < EXPECTED_HEADERS.length; index++) {
      const actual = readText(headerRow[index]);
      const expected = EXPECTED_HEADERS[index];

      if (actual !== expected) {
        throw new Error(
          `Tiêu đề cột ${String.fromCharCode(65 + index)} không đúng. Mong đợi: "${expected}".`,
        );
      }
    }
  };

  // ======================================================
  // HANDLE FILE
  // ======================================================

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setFileError('');
    setResult(null);
    setRows([]);
    setFileName('');

    const extension = file.name.split('.').pop()?.toLowerCase();

    if (!['xlsx', 'xls'].includes(extension ?? '')) {
      setFileError('Vui lòng chọn file Excel có định dạng .xlsx hoặc .xls.');

      event.target.value = '';
      return;
    }

    try {
      setIsReading(true);

      // Lấy danh sách lĩnh vực, ngành nghề để ánh xạ ID
      const industryGroups = await industryApi.getIndustryList();

      // Đọc file Excel
      const buffer = await file.arrayBuffer();

      const workbook = XLSX.read(buffer, {
        type: 'array',
        cellDates: false,
      });

      // Tìm đúng sheet danh sách cơ sở
      const sheetName = workbook.SheetNames.find(
        (name) => name === 'Danh sách cơ sở',
      );

      if (!sheetName) {
        throw new Error(
          'Không tìm thấy sheet "Danh sách cơ sở" trong file Excel.',
        );
      }

      const worksheet = workbook.Sheets[sheetName];

      if (!worksheet) {
        throw new Error('Không thể đọc dữ liệu trong sheet danh sách cơ sở.');
      }

      /**
       * Quan trọng:
       * header: 1 -> đọc theo mảng vị trí cột A-R.
       * raw: true -> giữ nguyên giá trị số để kiểm tra dữ liệu.
       */
      const excelRows = XLSX.utils.sheet_to_json(worksheet, {
        header: 1,
        defval: '',
        raw: true,
        blankrows: false,
      }) as unknown[][];

      if (excelRows.length <= 1) {
        throw new Error('Sheet danh sách cơ sở chưa có dữ liệu.');
      }

      // Kiểm tra cấu trúc tiêu đề
      validateExcelHeaders(excelRows[0] ?? []);

      // Bỏ dòng tiêu đề
      const dataRows = excelRows.slice(1);

      const parsedRows: ExcelRow[] = [];

      dataRows.forEach((cells, index) => {
        // Bỏ qua dòng hoàn toàn trống
        const isEmptyRow = cells.every(
          (value) =>
            value === null ||
            value === undefined ||
            String(value).trim() === '',
        );

        if (isEmptyRow) return;

        // Ánh xạ A-R thành thuộc tính hệ thống
        const raw = mapExcelRowToObject(cells);

        // Chuyển đổi dữ liệu
        const data = parseExcelRow(raw, industryGroups);

        // Kiểm tra dữ liệu
        const errors = validateExcelRow(raw, data);

        parsedRows.push({
          id: index + 1,
          excelRow: index + 2,
          data,
          errors,
        });
      });

      if (parsedRows.length === 0) {
        throw new Error('Không tìm thấy dòng dữ liệu cơ sở trong file Excel.');
      }

      setRows(parsedRows);
      setFileName(file.name);

      const invalid = parsedRows.filter((row) => row.errors.length > 0).length;

      if (invalid > 0) {
        warning({
          title: 'Đã đọc file Excel',
          message: `Đọc được ${parsedRows.length} dòng, có ${invalid} dòng cần kiểm tra.`,
        });
      } else {
        success({
          title: 'Đọc file thành công',
          message: `Đã đọc ${parsedRows.length} dòng dữ liệu hợp lệ.`,
        });
      }
    } catch (err) {
      console.error('Read Excel error:', err);

      setFileError(
        err instanceof Error ? err.message : 'Không thể đọc file Excel.',
      );
    } finally {
      setIsReading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // ======================================================
  // DELETE ROW
  // ======================================================

  const handleDeleteRow = (id: number) => {
    setRows((prev) => prev.filter((row) => row.id !== id));

    setResult(null);
  };

  // ======================================================
  // CLEAR
  // ======================================================

  const handleClear = () => {
    setRows([]);
    setFileName('');
    setFileError('');
    setResult(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // ======================================================
  // UPLOAD
  // ======================================================

  const handleUpload = async () => {
    if (rows.length === 0 || invalidCount > 0) {
      return;
    }

    // Keep the original Excel values after validation to preserve the payload.
    const facilityList = rows.map((row) => row.data);
    if (!facilityList.every(isValidFacilityDraft)) {
      return;
    }

    const isCreated = await facilityService.createFacilityList(
      facilityList,
      batchId,
    );

    setResult({
      success: facilityList.length,
      failed: 0,
    });

    success({
      title: 'Kiểm tra hoàn tất',
      message: `Có ${facilityList.length} cơ sở sẵn sàng để gửi lên hệ thống.`,
    });
  };

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <div className="space-y-5">
      {/* Hướng dẫn */}
      <div className="border-border bg-muted/30 rounded-xl border p-4">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
            <FileSpreadsheet size={20} />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-foreground text-sm font-semibold">
              Tạo danh sách cơ sở bằng Excel
            </h3>

            <p className="text-muted-foreground mt-1 text-xs leading-5">
              Tải file mẫu, điền thông tin cơ sở theo đúng cấu trúc quy định,
              sau đó tải file lên để kiểm tra dữ liệu.
            </p>

            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="text-primary hover:text-primary/80 mt-3 inline-flex items-center gap-2 text-sm font-medium transition"
            >
              <Download size={15} />
              Tải file Excel mẫu
            </button>
          </div>
        </div>
      </div>

      {/* Upload */}
      <div className="border-border hover:border-primary/50 bg-background rounded-xl border-2 border-dashed px-5 py-8 text-center transition">
        <div className="bg-primary/10 text-primary mx-auto flex size-12 items-center justify-center rounded-xl">
          <FileUp size={22} />
        </div>

        <h3 className="text-foreground mt-3 text-sm font-semibold">
          Chọn file Excel để tải lên
        </h3>

        <p className="text-muted-foreground mt-1 text-xs">
          Hỗ trợ định dạng .xlsx và .xls
        </p>

        <button
          type="button"
          disabled={isReading}
          onClick={() => fileInputRef.current?.click()}
          className="bg-primary hover:bg-primary-hover mt-4 inline-flex h-9 items-center gap-2 rounded-lg px-4 text-sm font-medium text-white transition disabled:opacity-50"
        >
          <FileUp size={15} />
          {isReading ? 'Đang đọc file...' : 'Chọn file'}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFile}
          className="hidden"
        />

        {fileName && (
          <div className="bg-muted mx-auto mt-4 flex max-w-md items-center justify-between gap-3 rounded-lg px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <FileSpreadsheet
                size={16}
                className="shrink-0 text-emerald-600"
              />

              <span className="text-foreground truncate text-xs font-medium">
                {fileName}
              </span>
            </div>

            <button
              type="button"
              onClick={handleClear}
              title="Xóa file"
              className="text-muted-foreground shrink-0 hover:text-red-500"
            >
              <X size={16} />
            </button>
          </div>
        )}
      </div>

      {/* File error */}
      {fileError && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          {fileError}
        </div>
      )}

      {/* Statistics */}
      {rows.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="border-border bg-card rounded-xl border p-3">
              <p className="text-muted-foreground text-xs">Tổng số cơ sở</p>

              <p className="text-foreground mt-1 text-xl font-semibold">
                {rows.length}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
              <p className="text-xs text-emerald-700">Dữ liệu hợp lệ</p>

              <p className="mt-1 text-xl font-semibold text-emerald-700">
                {validCount}
              </p>
            </div>

            <div className="rounded-xl border border-red-200 bg-red-50 p-3">
              <p className="text-xs text-red-600">Dữ liệu không hợp lệ</p>

              <p className="mt-1 text-xl font-semibold text-red-600">
                {invalidCount}
              </p>
            </div>
          </div>

          {/* Preview */}
          <div className="border-border overflow-hidden rounded-xl border">
            <div className="border-border bg-muted/30 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
              <div>
                <h3 className="text-foreground text-sm font-semibold">
                  Xem trước dữ liệu
                </h3>

                <p className="text-muted-foreground mt-0.5 text-xs">
                  Kiểm tra lỗi trước khi xác nhận tạo cơ sở.
                </p>
              </div>

              <button
                type="button"
                onClick={handleClear}
                className="text-muted-foreground inline-flex items-center gap-1.5 text-xs transition hover:text-red-500"
              >
                <Trash2 size={14} />
                Xóa dữ liệu
              </button>
            </div>

            <div className="max-h-[430px] overflow-auto">
              <table className="w-full min-w-[1450px] border-collapse text-left text-xs">
                <thead className="bg-muted/50 sticky top-0 z-10">
                  <tr>
                    <th className="border-border border-b px-3 py-3 font-semibold">
                      Dòng Excel
                    </th>

                    <th className="border-border border-b px-3 py-3 font-semibold">
                      Tên cơ sở
                    </th>

                    <th className="border-border border-b px-3 py-3 font-semibold">
                      Chủ sở hữu
                    </th>

                    <th className="border-border border-b px-3 py-3 font-semibold">
                      Mã PC07
                    </th>

                    <th className="border-border border-b px-3 py-3 font-semibold">
                      Mã trung tâm
                    </th>

                    <th className="border-border border-b px-3 py-3 font-semibold">
                      Khai báo CSDL
                    </th>

                    <th className="border-border border-b px-3 py-3 font-semibold">
                      Cam kết truyền tin
                    </th>

                    <th className="border-border border-b px-3 py-3 font-semibold">
                      Lắp đặt thiết bị truyền tin
                    </th>

                    <th className="border-border border-b px-3 py-3 font-semibold">
                      Năm thành lập
                    </th>

                    <th className="border-border border-b px-3 py-3 font-semibold">
                      Phân loại
                    </th>
                    <th className="border-border border-b px-3 py-3 font-semibold">
                      Trạng thái hoạt động
                    </th>
                    <th className="border-border border-b px-3 py-3 font-semibold">
                      Trạng thái hồ sơ
                    </th>

                    <th className="border-border border-b px-3 py-3 font-semibold">
                      Kiểm tra dữ liệu
                    </th>

                    <th className="border-border border-b px-3 py-3 font-semibold">
                      Thao tác
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-border border-b last:border-0"
                    >
                      <td className="text-muted-foreground px-3 py-3">
                        {row.excelRow}
                      </td>

                      <td className="text-foreground max-w-[220px] truncate px-3 py-3 font-medium">
                        {row.data.name || '—'}
                      </td>

                      <td className="text-foreground px-3 py-3">
                        {row.data.ownerType === undefined
                          ? '—'
                          : (ownerTypeMap[row.data.ownerType] ??
                            row.data.ownerType)}
                      </td>

                      <td className="text-foreground px-3 py-3">
                        {row.data.pc07RecordCode || '—'}
                      </td>

                      <td className="text-foreground px-3 py-3">
                        {row.data.commandCenter?.code || '—'}
                      </td>

                      <td className="text-foreground px-3 py-3">
                        {row.data.commandCenter.isDbDeclared === undefined
                          ? '—'
                          : row.data.commandCenter.isDbDeclared
                            ? 'Có'
                            : 'Không'}
                      </td>

                      <td className="text-foreground px-3 py-3">
                        {row.data.commandCenter?.isTransmissionCommitted ===
                        undefined
                          ? '—'
                          : row.data.commandCenter.isTransmissionCommitted
                            ? 'Có'
                            : 'Không'}
                      </td>

                      <td className="text-foreground px-3 py-3">
                        {row.data.commandCenter?.hasInstalledTransmission ===
                        undefined
                          ? '—'
                          : row.data.commandCenter.hasInstalledTransmission
                            ? 'Có'
                            : 'Không'}
                      </td>

                      <td className="text-foreground px-3 py-3">
                        {Number.isFinite(row.data.establishedYear)
                          ? row.data.establishedYear
                          : '—'}
                      </td>

                      <td className="text-foreground px-3 py-3">
                        {row.data.facilityAppendixList
                          .map((item) => facilityAppendixMap[item])
                          .filter(Boolean)
                          .join(', ') || '—'}
                      </td>
                      <td className="text-foreground px-3 py-3">
                        {row.data.facilityStatus === undefined
                          ? '—'
                          : (facilityStatusMap[row.data.facilityStatus] ?? '—')}
                      </td>
                      <td className="text-foreground px-3 py-3">
                        {row.data.facilityRecordStatus === undefined
                          ? '—'
                          : (facilityRecordStatusMap[
                              row.data.facilityRecordStatus
                            ] ?? '—')}
                      </td>
                      <td className="px-3 py-3">
                        {row.errors.length === 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700">
                            <span className="size-1.5 rounded-full bg-emerald-500" />
                            Hợp lệ
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-1 text-[11px] font-medium text-red-600">
                            <span className="size-1.5 rounded-full bg-red-500" />
                            {row.errors.length} lỗi
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => handleDeleteRow(row.id)}
                          title="Xóa dòng"
                          className="text-muted-foreground hover:text-red-500"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Error details */}
            {invalidCount > 0 && (
              <div className="border-t border-red-200 bg-red-50/50 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <AlertCircle size={17} className="text-red-600" />

                  <h4 className="text-sm font-semibold text-red-700">
                    Chi tiết lỗi dữ liệu
                  </h4>
                </div>

                <div className="max-h-[250px] space-y-3 overflow-y-auto">
                  {rows
                    .filter((row) => row.errors.length > 0)
                    .map((row) => (
                      <div
                        key={row.id}
                        className="rounded-lg border border-red-200 bg-white p-3"
                      >
                        <p className="text-xs font-semibold text-red-700">
                          Dòng Excel {row.excelRow}:{' '}
                          {row.data.name || 'Chưa có tên cơ sở'}
                        </p>

                        <ul className="mt-2 space-y-1">
                          {row.errors.map((message, index) => (
                            <li
                              key={`${row.id}-${index}`}
                              className="text-xs leading-5 text-red-600"
                            >
                              • {message}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Result */}
          {result && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-sm font-semibold text-emerald-700">
                Đã kiểm tra dữ liệu
              </p>

              <p className="mt-1 text-xs text-emerald-700">
                Số cơ sở sẵn sàng: {result.success}
                {' · '}
                Số lỗi: {result.failed}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted-foreground text-xs">
              {invalidCount > 0
                ? 'Vui lòng sửa các dòng không hợp lệ trong file Excel và tải lên lại.'
                : 'Tất cả dữ liệu đã vượt qua bước kiểm tra.'}
            </p>

            <button
              type="button"
              disabled={rows.length === 0 || invalidCount > 0}
              onClick={handleUpload}
              className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center justify-center rounded-lg px-5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-40"
            >
              Xác nhận tạo {validCount} cơ sở
            </button>
          </div>
        </>
      )}
    </div>
  );
}
