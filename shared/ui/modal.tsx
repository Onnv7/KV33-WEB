import { useEffect, useEffectEvent } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
  showCloseButton?: boolean;
  fitContent?: boolean;
  heightClassName?: string;
  closeOnEscape?: boolean;
};

let openModalCount = 0;
let previousBodyOverflow = '';

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = 'max-w-3xl',
  showCloseButton = true,
  fitContent = false,
  heightClassName = fitContent ? 'max-h-[85vh]' : 'h-[85vh]',
  closeOnEscape = true,
}: ModalProps) {
  const close = useEffectEvent(onClose);

  useEffect(() => {
    if (!open) return;

    if (openModalCount === 0) {
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    openModalCount += 1;

    return () => {
      openModalCount -= 1;
      if (openModalCount === 0)
        document.body.style.overflow = previousBodyOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !closeOnEscape) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, closeOnEscape]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`flex ${heightClassName} w-full ${maxWidth} border-border bg-card flex-col overflow-hidden rounded-t-xl border shadow-2xl max-sm:!h-[100dvh] max-sm:!max-h-[100dvh] sm:rounded-xl`}
      >
        <div className="border-border flex shrink-0 items-center justify-between border-b px-5 py-4">
          <h2 className="text-foreground text-base font-semibold">{title}</h2>

          {showCloseButton && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="text-muted-foreground hover:bg-accent hover:text-foreground rounded-lg p-2 transition-colors"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="max-sm:[&_form>div:last-child:has(>button[type=submit])]:bg-card min-h-0 flex-1 overflow-y-auto p-5 max-sm:[&_form>div:last-child:has(>button[type=submit])]:sticky max-sm:[&_form>div:last-child:has(>button[type=submit])]:bottom-0 max-sm:[&_form>div:last-child:has(>button[type=submit])]:pb-2">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
