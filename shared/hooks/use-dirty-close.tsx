import { useEffect, useState } from 'react';
import { Modal } from '@/shared/ui/modal';
import { useLeaveGuard } from './use-leave-guard';

export function useDirtyClose(dirty: boolean, onClose: () => void) {
  const [confirming, setConfirming] = useState(false);
  const navigation = useLeaveGuard(dirty);

  useEffect(() => {
    if (!confirming && !navigation.target) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      setConfirming(false);
      navigation.stay();
    };
    document.addEventListener('keydown', handleEscape, true);
    return () => document.removeEventListener('keydown', handleEscape, true);
  }, [confirming, navigation]);

  return {
    close: () => {
      if (dirty) setConfirming(true);
      else onClose();
    },
    confirmation: (
      <Modal
        open={confirming || !!navigation.target}
        onClose={() => {
          setConfirming(false);
          navigation.stay();
        }}
        title="Thay đổi chưa được lưu"
        maxWidth="max-w-md"
        fitContent
        closeOnEscape={false}
      >
        <p className="text-foreground text-sm">
          Bạn có muốn bỏ các thay đổi chưa lưu?
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => {
              setConfirming(false);
              navigation.stay();
            }}
            className="border-border text-foreground hover:bg-muted inline-flex h-10 items-center rounded-lg border px-4 text-sm font-medium transition"
          >
            Tiếp tục sửa
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirming(false);
              if (navigation.target) navigation.leave();
              else onClose();
            }}
            className="inline-flex h-10 items-center rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700"
          >
            Bỏ thay đổi
          </button>
        </div>
      </Modal>
    ),
  };
}
