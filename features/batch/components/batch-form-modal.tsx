'use client';
import { useDirtyClose } from '@/shared/hooks/use-dirty-close';

import { type FormEvent, useState } from 'react';
import { textareaClass } from '@/shared/ui/form-classes';
import { Modal } from '@/shared/ui/modal';

const MAX_BATCH_NOTE_LENGTH = 500;

type BatchFormModalProps = {
  mode: 'create' | 'edit';
  batchName?: string;
  initialNote: string;
  isSubmitting: boolean;
  onSubmit: (note: string | null) => Promise<void>;
  onClose: () => void;
};

export function BatchFormModal({
  mode,
  batchName,
  initialNote,
  isSubmitting,
  onSubmit,
  onClose,
}: BatchFormModalProps) {
  const [note, setNote] = useState(initialNote);
  const [error, setError] = useState('');
  const guard = useDirtyClose(note !== initialNote, onClose);

  const isCreate = mode === 'create';
  const title = isCreate ? 'Mở đợt mới' : 'Sửa đợt';
  const submitLabel = isCreate ? 'Mở đợt' : 'Lưu thay đổi';
  const loadingLabel = isCreate ? 'Đang mở...' : 'Đang lưu...';

  const handleClose = () => {
    if (!isSubmitting) guard.close();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (note.length > MAX_BATCH_NOTE_LENGTH) {
      setError(`Ghi chú không được vượt quá ${MAX_BATCH_NOTE_LENGTH} ký tự.`);
      return;
    }

    const trimmedNote = note.trim();
    setError('');
    await onSubmit(trimmedNote || null);
  };

  return (
    <>
      <Modal
        open
        onClose={handleClose}
        title={title}
        maxWidth="max-w-md"
        showCloseButton={!isSubmitting}
        fitContent
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {isCreate ? (
            <p className="text-muted-foreground text-sm">
              Số đợt sẽ được tạo tự động.
            </p>
          ) : (
            <div className="border-border bg-muted/50 rounded-lg border px-3 py-2 text-sm">
              <span className="text-foreground font-semibold">{batchName}</span>
            </div>
          )}

          <div className="w-full">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="batch-note"
                className="text-foreground block text-sm font-medium"
              >
                Ghi chú
              </label>
              <span className="text-muted-foreground text-xs tabular-nums">
                {note.length}/{MAX_BATCH_NOTE_LENGTH}
              </span>
            </div>
            <textarea
              id="batch-note"
              rows={3}
              autoFocus
              maxLength={MAX_BATCH_NOTE_LENGTH}
              disabled={isSubmitting}
              value={note}
              placeholder="Nhập ghi chú (không bắt buộc)"
              className={`${textareaClass(Boolean(error))} resize-y`}
              onChange={(event) => {
                setNote(event.target.value);
                if (error) setError('');
              }}
            />
            {error && (
              <p className="mt-1.5 text-xs font-medium text-red-500">{error}</p>
            )}
          </div>

          {isCreate && (
            <div className="border-border bg-muted/50 text-muted-foreground rounded-lg border p-3 text-sm leading-6">
              <p className="text-foreground mb-1 font-medium">
                Lưu ý khi mở đợt mới:
              </p>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  Cơ sở của đợt gần nhất được chuyển sang đợt mới cùng cán bộ
                  phụ trách.
                </li>
                <li>Hồ sơ Mới tự chuyển thành Đang hiệu lực.</li>
                <li>Hồ sơ Đã kết thúc không được chuyển.</li>
              </ul>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleClose}
              className="border-border text-foreground hover:bg-muted inline-flex h-10 items-center rounded-lg border px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? loadingLabel : submitLabel}
            </button>
          </div>
        </form>
      </Modal>
      {guard.confirmation}
    </>
  );
}
