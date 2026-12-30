import { accountApi } from '@/features/account/account.api';
import { catalogApi } from '@/features/catalog/catalog.api';
import { tableColumnApi } from '@/features/table-column/table-column.api';
import { useRef, useState } from 'react';
import { inspectionService } from '@/features/inspection/inspection.service';
import {
  IncompleteListError,
  loadBatchFacilities,
} from '@/features/inspection/schedule-pages';
import {
  applyImportErrors,
  parseScheduleWorkbook,
  ScheduleFileError,
  validEntries,
} from '@/features/inspection/schedule-import';
import type { ImportEntry } from '@/features/inspection/types/inspection.types';

export type Props = {
  batchId?: string;
  /** Whose facilities the template lists; every facility when omitted. */
  templateOfficerId?: string;
  /** Whose facilities a file may refer to; every facility when omitted. */
  scopeOfficerId?: string;
  onSaved: (count: number, entries: ImportEntry[]) => void;
};

export function useScheduleImport({
  batchId,
  templateOfficerId,
  scopeOfficerId,
  onSaved,
  onClose,
}: Props & { onClose: () => void; batchId: string }) {
  const version = useRef(0);
  const submitting = useRef(false);
  const [saving, setSaving] = useState(false);
  const [checking, setChecking] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [filename, setFilename] = useState('');
  const [message, setMessage] = useState('');
  const [templateError, setTemplateError] = useState('');
  const [preview, setPreview] =
    useState<ReturnType<typeof parseScheduleWorkbook>>();
  const entries = validEntries(preview?.rows ?? []);

  async function loadOfficers() {
    return scopeOfficerId ? undefined : accountApi.getOfficers();
  }

  async function download() {
    setDownloading(true);
    setTemplateError('');
    try {
      const [facilities, types, layout, facilityLayout, officers] =
        await Promise.all([
          loadBatchFacilities(batchId, templateOfficerId),
          catalogApi.list('inspection-types'),
          tableColumnApi.list('schedule'),
          tableColumnApi.list('facility'),
          loadOfficers(),
        ]);
      const { buildScheduleTemplate } =
        await import('@/features/inspection/schedule-excel');
      const { downloadExcelWorkbook } =
        await import('@/shared/excel/excel-export');
      await downloadExcelWorkbook(
        await buildScheduleTemplate(facilities, types, {
          layout,
          facilityLayout,
          officers,
        }),
        'mau-lich-kiem-tra.xlsx',
      );
    } catch (error) {
      setTemplateError(
        error instanceof IncompleteListError
          ? error.message
          : 'Không thể tải file mẫu. Vui lòng thử lại.',
      );
    } finally {
      setDownloading(false);
    }
  }

  async function check(file: File) {
    if (submitting.current) return;
    const request = ++version.current;
    setFilename(file.name);
    setChecking(true);
    setMessage('');
    setPreview(undefined);
    try {
      if (
        !file.name.toLowerCase().endsWith('.xlsx') ||
        file.size > 5 * 1024 * 1024
      )
        throw new ScheduleFileError('Vui lòng chọn tệp .xlsx không quá 5 MB.');
      const { Workbook } = await import('exceljs');
      const workbook = new Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());
      if (version.current !== request) return;
      const [facilities, types, layout, officers] = await Promise.all([
        loadBatchFacilities(batchId, scopeOfficerId),
        catalogApi.list('inspection-types'),
        tableColumnApi.list('schedule'),
        loadOfficers(),
      ]);
      if (version.current !== request) return;
      const { rows, skipped } = parseScheduleWorkbook(
        workbook,
        facilities,
        types,
        layout,
        officers,
      );
      const candidates = validEntries(rows);
      const errors = candidates.length
        ? (await inspectionService.importSchedules(candidates, true)).errors
        : [];
      if (version.current === request)
        setPreview({ rows: applyImportErrors(rows, errors), skipped });
    } catch (error) {
      if (version.current === request)
        setMessage(
          error instanceof ScheduleFileError ||
            error instanceof IncompleteListError
            ? error.message
            : 'Không thể kiểm tra tệp. Vui lòng kiểm tra định dạng và thử lại.',
        );
    } finally {
      if (version.current === request) setChecking(false);
    }
  }

  async function save() {
    if (submitting.current || !preview || !entries.length) return;
    submitting.current = true;
    setSaving(true);
    setMessage('');
    try {
      const { created, errors } = await inspectionService.importSchedules(
        entries,
        false,
      );
      if (errors.length) {
        setPreview({
          ...preview,
          rows: applyImportErrors(preview.rows, errors),
        });
        setMessage('Chưa lưu lịch nào. Vui lòng xem các dòng lỗi bên dưới.');
        return;
      }
      onSaved(created, entries);
      onClose();
    } catch {
      setMessage(
        'Không thể xác nhận kết quả nhập. Vui lòng kiểm tra danh sách trước khi thử lại.',
      );
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  }

  return {
    close: () => {
      if (!submitting.current) {
        version.current++;
        onClose();
      }
    },
    saving,
    checking,
    downloading,
    filename,
    message,
    templateError,
    preview,
    entries,
    download,
    check,
    save,
  };
}
