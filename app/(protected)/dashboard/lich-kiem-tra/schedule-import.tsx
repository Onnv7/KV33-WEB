import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { inspectionService } from '@/lib/features/inspection/inspection.service';
import {
  IncompleteListError,
  loadBatchFacilities,
} from '@/lib/features/inspection/schedule-pages';
import {
  applyImportErrors,
  parseScheduleWorkbook,
  ScheduleFileError,
  validEntries,
  type PreviewRow,
} from '@/lib/features/inspection/schedule-import';
import type { ImportEntry } from '@/lib/features/inspection/inspection.types';

type Props = {
  batchId?: string;
  /** Whose facilities the template lists; every facility when omitted. */
  templateOfficerId?: string;
  /** Whose facilities a file may refer to; every facility when omitted. */
  scopeOfficerId?: string;
  onSaved: (count: number, entries: ImportEntry[]) => void;
};

const button =
  'border-border hover:bg-muted inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium disabled:opacity-50';

export function ScheduleImport({ batchId, ...props }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={button}
        disabled={!batchId}
        onClick={() => setOpen(true)}
      >
        <Upload size={16} aria-hidden />
        Nhập Excel
      </button>
      {open && batchId && (
        <ImportDialog
          batchId={batchId}
          {...props}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

function ImportDialog({
  batchId,
  templateOfficerId,
  scopeOfficerId,
  onSaved,
  onClose,
}: Props & { batchId: string; onClose: () => void }) {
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

  async function download() {
    setDownloading(true);
    setTemplateError('');
    try {
      const facilities = await loadBatchFacilities(
        batchId,
        templateOfficerId,
      );
      const { buildScheduleTemplate } =
        await import('@/lib/features/inspection/schedule-excel');
      const { downloadExcelWorkbook } =
        await import('@/lib/features/excel/excel-export');
      await downloadExcelWorkbook(
        buildScheduleTemplate(facilities),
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
      const facilities = await loadBatchFacilities(batchId, scopeOfficerId);
      if (version.current !== request) return;
      const { rows, skipped } = parseScheduleWorkbook(workbook, facilities);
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

  return (
    <Modal
      open
      title="Nhập Excel"
      maxWidth="max-w-5xl"
      fitContent
      showCloseButton={!saving}
      onClose={() => {
        if (!submitting.current) {
          version.current++;
          onClose();
        }
      }}
    >
      <div className="space-y-4 text-sm">
        <p className="text-muted-foreground">
          Chọn tệp .xlsx tối đa 5 MB, không quá 500 dòng có ngày kiểm tra. Dòng
          trống ngày sẽ được bỏ qua.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            className={button}
            disabled={downloading || saving}
            onClick={download}
          >
            {downloading ? 'Đang tải…' : 'Tải file mẫu'}
          </button>
          <label className={button + ' cursor-pointer'}>
            Chọn tệp
            <input
              type="file"
              accept=".xlsx"
              className="sr-only"
              disabled={saving}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (file) void check(file);
              }}
            />
          </label>
          {filename && (
            <span className="max-w-xs truncate" title={filename}>
              {filename}
            </span>
          )}
          {checking && <span role="status">Đang kiểm tra tệp…</span>}
        </div>
        {templateError && (
          <p className="text-destructive" role="alert">
            {templateError}
          </p>
        )}
        {message && (
          <p className="text-destructive" role="alert">
            {message}
          </p>
        )}
        {preview && (
          <>
            <p className="font-medium">
              {entries.length} hợp lệ · {preview.rows.length - entries.length}{' '}
              lỗi · {preview.skipped} bỏ qua
            </p>
            <PreviewTable rows={preview.rows} />
            <div className="flex justify-end">
              <button
                className="bg-primary text-primary-foreground rounded-lg px-4 py-2 font-medium disabled:opacity-50"
                disabled={saving || !entries.length}
                onClick={save}
              >
                {saving
                  ? 'Đang nhập…'
                  : 'Nhập ' + entries.length + ' lịch hợp lệ'}
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}

function PreviewTable({ rows }: { rows: PreviewRow[] }) {
  return (
    <div className="border-border max-h-[42vh] overflow-auto rounded-lg border">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted sticky top-0">
          <tr>
            {[
              'Dòng',
              'Cơ sở',
              'Ngày kiểm tra',
              'Loại kiểm tra',
              'Trạng thái',
            ].map((label) => (
              <th className="p-2" key={label}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-border divide-y">
          {rows.map((row) => (
            <tr key={row.number} className="break-words [&>td]:p-2">
              <td>{row.number}</td>
              <td>{row.facility}</td>
              <td>{row.date}</td>
              <td>{row.type}</td>
              <td
                className={row.error ? 'text-destructive' : 'text-emerald-700'}
              >
                {row.error ?? 'Hợp lệ'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
