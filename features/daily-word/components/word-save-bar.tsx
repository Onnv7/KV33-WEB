import {
  filterPanel,
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';

export function WordSaveBar({
  dirty,
  busy,
  date,
  error,
  onPreview,
  onSave,
}: {
  dirty: boolean;
  busy: boolean;
  date: string;
  error?: string;
  onPreview: () => void;
  onSave: () => void;
}) {
  return (
    <div className={`sticky bottom-0 z-10 ${filterPanel}`}>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p
          role="status"
          className={
            dirty ? 'text-warning text-sm' : 'text-muted-foreground text-sm'
          }
        >
          {dirty ? 'Có thay đổi chưa lưu' : 'Đã lưu thiết lập'}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={secondaryButton}
            disabled={busy || !date}
            onClick={onPreview}
          >
            Xem trước file Word
          </button>
          <button
            type="button"
            className={primaryButton}
            disabled={busy || !dirty}
            onClick={onSave}
          >
            Lưu thiết lập
          </button>
        </div>
      </div>
    </div>
  );
}
