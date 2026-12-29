import { useState } from 'react';
import { Upload } from 'lucide-react';
import { Modal } from '@/shared/ui/modal';
import { useDirtyClose } from '@/shared/hooks/use-dirty-close';
import { type PreviewRow } from '@/features/inspection/schedule-import';

import { useScheduleImport } from '../hooks/use-schedule-import';
import type { Props } from '../hooks/use-schedule-import';

const button =
  'border-border hover:bg-muted inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium disabled:opacity-50';

export function ScheduleImport({
  batchId,
  className = '',
  ...props
}: Props & { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={`${button} ${className}`}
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
  const {
    close,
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
  } = useScheduleImport({
    batchId,
    templateOfficerId,
    scopeOfficerId,
    onSaved,
    onClose,
  });
  const guard = useDirtyClose(Boolean(filename), close);
  return (
    <>
      <Modal
        open
        title="Nhập Excel"
        maxWidth="max-w-5xl"
        fitContent
        showCloseButton={!saving}
        onClose={guard.close}
      >
        <div className="space-y-4 text-sm">
          <p className="text-muted-foreground">
            Chọn tệp .xlsx tối đa 5 MB, không quá 500 dòng có ngày kiểm tra.
            Dòng trống ngày sẽ được bỏ qua.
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
      {guard.confirmation}
    </>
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
