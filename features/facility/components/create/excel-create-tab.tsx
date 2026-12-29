'use client';

import { useEffect } from 'react';

import {
  Download,
  FileSpreadsheet,
  FileUp,
  AlertCircle,
  X,
} from 'lucide-react';
import { ExcelPreviewTable } from './excel-preview-table';

import { useExcelCreate } from '../../hooks/use-excel-create';
type ExcelCreateTabProps = {
  batchId: string;
  accountId?: string;
  onCreated: () => void;
  onDirtyChange: (dirty: boolean) => void;
};
export function ExcelCreateTab({
  batchId,
  accountId,
  onCreated,
  onDirtyChange,
}: ExcelCreateTabProps) {
  const {
    fileInputRef,
    fileName,
    rows,
    columns,
    isReading,
    isUploading,
    fileError,
    validCount,
    invalidCount,
    handleDownloadTemplate,
    handleFile,
    handleDeleteRow,
    handleClear,
    handleUpload,
  } = useExcelCreate({ batchId, accountId, onCreated });
  useEffect(() => {
    onDirtyChange(Boolean(fileName));
  }, [fileName, onDirtyChange]);
  return (
    <div className="space-y-5">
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
            columns={columns}
            invalidCount={invalidCount}
            onClear={handleClear}
            onDeleteRow={handleDeleteRow}
          />

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted-foreground text-xs">
              {invalidCount > 0
                ? 'Vui lòng sửa các dòng không hợp lệ trong file Excel và tải lên lại.'
                : 'Tất cả dữ liệu đã vượt qua bước kiểm tra.'}
            </p>

            <button
              type="button"
              disabled={rows.length === 0 || invalidCount > 0 || isUploading}
              onClick={handleUpload}
              className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center justify-center rounded-lg px-5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isUploading ? 'Đang tạo...' : `Xác nhận tạo ${validCount} cơ sở`}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
