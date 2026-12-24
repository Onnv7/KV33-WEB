'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import * as XLSX from 'xlsx';

import {
  Download,
  FileSpreadsheet,
  FileUp,
  AlertCircle,
  X,
} from 'lucide-react';
import { industryApi } from '../../../../../../../api/industry.api';
import { excelService } from '../../../../../../../lib/features/excel/excel.service';
import { useToast } from '../../../../../../../lib/hooks/useContext/toast/use-toast';
import { facilityService } from '../../../../../../../lib/features/facility/facility.service';
import {
  mapExcelRowToObject,
  parseExcelRow,
  type ExcelRow,
} from './excel/excel-row';
import {
  isValidFacilityDraft,
  validateExcelHeaders,
  validateExcelRow,
} from './excel/excel-validation';
import { ExcelPreviewTable } from './excel/excel-preview-table';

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

    await facilityService.createFacilityList(facilityList, batchId);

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
          <ExcelPreviewTable
            rows={rows}
            invalidCount={invalidCount}
            onClear={handleClear}
            onDeleteRow={handleDeleteRow}
          />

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
