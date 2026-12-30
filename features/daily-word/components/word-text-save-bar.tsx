import {
  filterPanel,
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';

export function WordTextSaveBar({
  count,
  busy,
  error,
  onSave,
  onCancel,
}: {
  count: number;
  busy: boolean;
  error?: string;
  onSave: () => void;
  onCancel: () => void;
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
            count ? 'text-warning text-sm' : 'text-muted-foreground text-sm'
          }
        >
          {count} chỗ đã sửa
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={secondaryButton}
            disabled={busy}
            onClick={onCancel}
          >
            Hủy
          </button>
          <button
            type="button"
            className={primaryButton}
            disabled={busy || !count}
            onClick={onSave}
          >
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
}
