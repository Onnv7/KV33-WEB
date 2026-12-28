import { useRef, useState } from 'react';
import { AppError } from '@/shared/errors/app-error';
import { useToast } from '@/shared/toast/use-toast';
import { dailyWordApi } from './daily-word.api';
import { downloadWord, previewWarnings } from './daily-word-download';

export function useWordActions() {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();

  function clearError() {
    setError('');
  }

  async function run(action: () => Promise<void>, message?: string) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    clearError();
    try {
      await action();
      if (message) toast.success({ message });
    } catch (error) {
      setError(
        (error instanceof AppError && error.subErrorMessage) ||
          'Không thể thực hiện thao tác. Vui lòng thử lại.',
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function preview(date: string) {
    const response = await dailyWordApi.preview(date);
    downloadWord(response, `bao-cao-${date}.docx`);
    const warnings = previewWarnings(response);
    if (warnings) toast.warning({ message: warnings });
  }

  return { busy, error, clearError, run, preview };
}
