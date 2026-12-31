'use client';

import { useRef, useState, type ChangeEvent } from 'react';

import { tableColumnApi } from '@/features/table-column/table-column.api';
import { editableColumns } from '@/features/table-column/custom-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import { recomputeCustomDuplicates } from '@/features/facility/import/custom-columns';
import { industryApi } from '@/features/industry/industry.api';
import { catalogApi } from '@/features/catalog/catalog.api';
import { excelService } from '@/features/facility/export/facility-excel.service';
import { useToast } from '@/shared/toast/use-toast';
import { facilityService } from '@/features/facility/facility.service';
import { type ExcelRow } from '@/features/facility/import/excel-row';
import { createFacilitySchema } from '@/features/facility/schemas/facility-create.schema';
import {
  defaultFacilityFieldRules,
  facilityFieldRules,
} from '@/features/facility/facility-field-rules';
import {
  readFacilityWorkbook,
  workbookTexts,
} from '@/features/facility/import/read-facility-workbook';
import { resolveShortMapsLinks } from '@/features/table-column/short-maps-links';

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
  const [rules, setRules] = useState(defaultFacilityFieldRules);
  const [isReading, setIsReading] = useState(false);

  const [isUploading, setIsUploading] = useState(false);

  const [fileError, setFileError] = useState('');

  const validCount = rows.filter((row) => row.errors.length === 0).length;

  const invalidCount = rows.length - validCount;

  const handleDownloadTemplate = async () => {
    try {
      const industryGroups = await industryApi.getIndustryList();

      const columns = await tableColumnApi.list('facility');
      const wards = await catalogApi.list('wards');
      await excelService.downloadFacilityTemplate(
        industryGroups,
        columns,
        wards.map(({ name }) => name),
      );

      success({
        title: 'Tải biểu mẫu thành công',
        message: 'Đã tạo file Excel mẫu.',
      });
    } catch (err) {
      console.error('Facility operation failed:', err);

      warning({
        title: 'Không thể tải biểu mẫu',
        message: 'Vui lòng thử lại.',
      });
    }
  };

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

      const layout = await tableColumnApi.list('facility');
      const visibleColumns = editableColumns(layout);
      const fieldRules = facilityFieldRules(layout);
      const buffer = await file.arrayBuffer();
      const locations = visibleColumns.some(
        (column) => column.type === 'LOCATION',
      )
        ? await resolveShortMapsLinks(workbookTexts(buffer))
        : new Map<string, string>();

      const parsedRows = readFacilityWorkbook(
        buffer,
        industryGroups,
        visibleColumns,
        fieldRules,
        locations,
      );
      setColumns(visibleColumns);
      setRules(fieldRules);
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
      console.error('Facility operation failed:', err);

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

  const handleDeleteRow = (id: number) => {
    setRows((prev) =>
      recomputeCustomDuplicates(
        prev.filter((row) => row.id !== id),
        columns,
      ),
    );
  };

  const handleClear = () => {
    setRows([]);
    setFileName('');
    setFileError('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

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

    const schema = createFacilitySchema(rules);
    const facilityList = rows.flatMap((row) => {
      const result = schema.safeParse(row.data);
      return result.success
        ? [{ ...result.data, customValues: row.customValues }]
        : [];
    });
    if (facilityList.length !== rows.length) {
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
      console.error('Facility operation failed:', error);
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
