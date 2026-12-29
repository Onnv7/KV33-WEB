import { Modal } from './modal';

const outline =
  'border-border text-foreground hover:bg-muted inline-flex h-10 items-center rounded-lg border px-4 text-sm font-medium transition disabled:opacity-50';

export function LeaveGuardModal({
  open,
  busy,
  error,
  canSave = true,
  onStay,
  onDiscard,
  onSave,
}: {
  open: boolean;
  busy: boolean;
  error?: string;
  canSave?: boolean;
  onStay: () => void;
  onDiscard: () => void;
  onSave: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={() => {
        if (!busy) onStay();
      }}
      title="Lưu thay đổi?"
      maxWidth="max-w-md"
      fitContent
    >
      <div className="text-foreground space-y-2 text-sm leading-6">
        <p>Bạn có thay đổi chưa lưu. Lưu lại trước khi rời trang?</p>
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
      </div>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          autoFocus
          disabled={busy}
          onClick={onStay}
          className={outline}
        >
          Ở lại
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onDiscard}
          className={outline}
        >
          Không lưu
        </button>
        <button
          type="button"
          disabled={busy || !canSave}
          onClick={onSave}
          className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? 'Đang lưu…' : 'Lưu và rời trang'}
        </button>
      </div>
    </Modal>
  );
}
