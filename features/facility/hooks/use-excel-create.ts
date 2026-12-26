'use client';

import { useRef, useState, type ChangeEvent } from 'react';

import { tableColumnApi } from '@/features/table-column/table-column.api';
import { editableColumns } from '@/features/table-column/custom-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import { recomputeCustomDuplicates } from '@/features/facility/import/custom-columns';
import { industryApi } from '@/features/industry/industry.api';
import { excelService } from '@/features/facility/export/facility-excel.service';
import { useToast } from '@/shared/toast/use-toast';
import { facilityService } from '@/features/facility/facility.service';
import { type ExcelRow } from '@/features/facility/import/excel-row';
import { isValidFacilityDraft } from '@/features/facility/import/excel-validation';
import { readFacilityWorkbook } from '@/features/facility/import/read-facility-workbook';

type ExcelCreateTabProps = {
  batchId: string;
  accountId?: string;
  onCreated: () => void;
};

export function useExcelCreate({
  batchId,
  accountId,
  onCreated,
}: ExcelCreateTabProps) {
  const { success, warning } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = useState('');
  const [rows, setRows] = useState<ExcelRow[]>([]);
  const [columns, setColumns] = useState<TableColumn[]>([]);
  const [isReading, setIsReading] = useState(false);

  const [isUploading, setIsUploading] = useState(false);

  const [fileError, setFileError] = useState('');

  const validCount = rows.filter((row) => row.errors.length === 0).length;

  const invalidCount = rows.length - validCount;

  // ======================================================
  // DOWNLOAD TEMPLATE
  // ======================================================

  const handleDownloadTemplate = async () => {
    try {
      const industryGroups = await industryApi.getIndustryList();

      const columns = await tableColumnApi.list('facility');
      await excelService.downloadFacilityTemplate(industryGroups, columns);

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

      const industryGroups = await industryApi.getIndustryList();

      const visibleColumns = editableColumns(
        await tableColumnApi.list('facility'),
      );
      const buffer = await file.arrayBuffer();

      const parsedRows = readFacilityWorkbook(
        buffer,
        industryGroups,
        visibleColumns,
      );
      setColumns(visibleColumns);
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
    setRows((prev) =>
      recomputeCustomDuplicates(
        prev.filter((row) => row.id !== id),
        columns,
      ),
    );
  };

  // ======================================================
  // CLEAR
  // ======================================================

  const handleClear = () => {
    setRows([]);
    setFileName('');
    setFileError('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // ======================================================
  // UPLOAD
  // ======================================================

  const handleUpload = async () => {
    if (accountId === '') {
      warning({
        title: 'Chưa chọn cán bộ',
        message: 'Vui lòng chọn cán bộ quản lý cơ sở trước khi tạo.',
      });
      return;
    }
    if (rows.length === 0 || invalidCount > 0) {
      return;
    }

    // Keep the original Excel values after validation to preserve the payload.
    const facilityList = rows.map((row) => ({
      ...row.data,
      ...(columns.length ? { customValues: row.customValues } : {}),
    }));
    if (!facilityList.every(isValidFacilityDraft)) {
      return;
    }

    try {
      setIsUploading(true);
      await facilityService.createFacilityList(
        facilityList,
        batchId,
        accountId,
      );
    } catch (error) {
      // axiosAuth displays the error. Keep the list for retry.
      console.error('Lỗi tạo danh sách cơ sở:', error);
      return;
    } finally {
      setIsUploading(false);
    }

    success({
      title: 'Tạo cơ sở bằng Excel',
      message: `Đã tạo ${facilityList.length} cơ sở.`,
    });
    handleClear();
    onCreated();
  };

  // ======================================================
  // RENDER
  // ======================================================

  return {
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
  };
}
