import type { ReactNode } from 'react';
import { Modal } from './modal';

type ConfirmModalProps = {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  loadingLabel: string;
  isLoading: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export function ConfirmModal({
  open,
  title,
  children,
  confirmLabel,
  loadingLabel,
  isLoading,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  const close = () => {
    if (!isLoading) onClose();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={title}
      maxWidth="max-w-md"
      fitContent
    >
      <div className="text-foreground text-sm leading-6">{children}</div>

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          autoFocus
          disabled={isLoading}
          onClick={close}
          className="border-border text-foreground hover:bg-muted inline-flex h-10 items-center rounded-lg border px-4 text-sm font-medium transition disabled:opacity-50"
        >
          Hủy
        </button>
        <button
          type="button"
          disabled={isLoading}
          onClick={onConfirm}
          className="inline-flex h-10 items-center rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? loadingLabel : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
