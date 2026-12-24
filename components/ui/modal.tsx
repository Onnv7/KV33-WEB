import { useEffect } from 'react';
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
};

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = 'max-w-3xl',
  showCloseButton = true,
  fitContent = false,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`flex ${fitContent ? 'max-h-[85vh]' : 'h-[85vh]'} w-full ${maxWidth} border-border bg-card flex-col overflow-hidden rounded-xl border shadow-2xl`}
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

        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
