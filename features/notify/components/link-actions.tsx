import { useEffect, useRef, useState } from 'react';
import { Ellipsis, Send, Unlink } from 'lucide-react';
import { FloatingPopup } from '@/shared/ui/floating-popup';
import { secondaryButton } from '@/features/daily-report/components/report-controls';

export function LinkActions({
  name,
  disabled,
  onTest,
  onUnlink,
}: {
  name: string;
  disabled: boolean;
  onTest: () => void;
  onUnlink: () => void;
}) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      const target = event.target as Node;
      if (!anchor.current?.contains(target) && !popup.current?.contains(target))
        setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      anchor.current?.focus();
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const option =
    'hover:bg-muted flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm';

  return (
    <>
      <button
        type="button"
        ref={anchor}
        aria-label={`Thao tác liên kết của ${name}`}
        aria-expanded={open && !disabled}
        className={secondaryButton + ' h-8 w-8 px-0'}
        disabled={disabled}
        onClick={() => setOpen(!open)}
      >
        <Ellipsis size={16} aria-hidden />
      </button>
      {open && !disabled && (
        <FloatingPopup anchorRef={anchor} popupRef={popup} minWidth={144}>
          <button
            type="button"
            autoFocus
            className={option}
            onClick={() => {
              setOpen(false);
              onTest();
            }}
          >
            <Send size={14} aria-hidden /> Gửi thử
          </button>
          <button
            type="button"
            className={option + ' text-destructive'}
            onClick={() => {
              setOpen(false);
              onUnlink();
            }}
          >
            <Unlink size={14} aria-hidden /> Gỡ liên kết
          </button>
        </FloatingPopup>
      )}
    </>
  );
}
