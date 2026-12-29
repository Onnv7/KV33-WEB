'use client';
import { useDirtyClose } from '@/shared/hooks/use-dirty-close';

import { type FormEvent, useState } from 'react';
import { Modal } from '@/shared/ui/modal';
import TextInput from '@/shared/ui/text-input';

const MAX_BATCH_NAME_LENGTH = 255;

type BatchFormModalProps = {
  mode: 'create' | 'rename';
  initialName: string;
  isSubmitting: boolean;
  onSubmit: (name: string) => Promise<void>;
  onClose: () => void;
};

export function BatchFormModal({
  mode,
  initialName,
  isSubmitting,
  onSubmit,
  onClose,
}: BatchFormModalProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState('');
  const guard = useDirtyClose(name !== initialName, onClose);

  const isCreate = mode === 'create';
  const title = isCreate ? 'Mở đợt mới' : 'Đổi tên đợt';
  const submitLabel = isCreate ? 'Mở đợt' : 'Lưu tên';
  const loadingLabel = isCreate ? 'Đang mở...' : 'Đang lưu...';

  const handleClose = () => {
    if (!isSubmitting) guard.close();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Vui lòng nhập tên đợt.');
      return;
    }

    if (trimmedName.length > MAX_BATCH_NAME_LENGTH) {
      setError(`Tên đợt không được vượt quá ${MAX_BATCH_NAME_LENGTH} ký tự.`);
      return;
    }

    setError('');
    await onSubmit(trimmedName);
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
          <TextInput
            id="batch-name"
            variant="compact"
            label="Tên đợt"
            required
            autoFocus
            maxLength={MAX_BATCH_NAME_LENGTH}
            disabled={isSubmitting}
            value={name}
            error={error}
            placeholder="Nhập tên đợt"
            onChange={(event) => {
              setName(event.target.value);
              if (error) setError('');
            }}
          />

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
