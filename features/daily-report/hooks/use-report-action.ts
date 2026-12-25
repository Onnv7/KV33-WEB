import { useRef, useState } from 'react';
import { useToast } from '@/shared/toast/use-toast';

export function useReportAction(
  onSaved: () => void,
  message = 'Đã cập nhật dữ liệu báo cáo.',
) {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function run(action: () => Promise<void>, title: string) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await action();
      toast.success({ title, message });
      onSaved();
    } catch {
      return;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return { busy, run };
}
