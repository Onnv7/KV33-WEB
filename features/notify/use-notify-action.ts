import { useRef, useState } from 'react';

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
    } catch {
      setError(failureMessage);
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return { busy, error, setError, run };
}
