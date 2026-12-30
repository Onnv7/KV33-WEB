import { useRef, useState } from 'react';
import { AppError } from '@/shared/errors/app-error';

function serverMessage(error: unknown) {
  return error instanceof AppError &&
    error.subErrorCode >= 770 &&
    error.subErrorCode <= 773
    ? error.subErrorMessage
    : '';
}

export function useNotifyAction() {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function run(action: () => Promise<void>, failureMessage: string) {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    setError('');

    try {
      await action();
      return true;
    } catch (error) {
      setError(serverMessage(error) || failureMessage);
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return { busy, error, setError, run };
}
