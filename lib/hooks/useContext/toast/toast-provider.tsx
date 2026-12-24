'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { ToastItem } from '../../../../components/ui/toast-item';
import {
  ToastContextValue,
  ToastData,
  ToastOptions,
  ToastType,
} from './toast-provider.type';
import type { ApiErrorInfo } from '../../../types/api-error.types';
import { API_ERROR_EVENT } from '../../../utils/api-error';

export const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const remove = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const clear = useCallback(() => {
    setToasts([]);
  }, []);

  const toast = useCallback(
    (type: ToastType, { title, message, duration = 3000 }: ToastOptions) => {
      const id = crypto.randomUUID();

      setToasts((current) => [
        ...current,
        {
          id,
          type,
          title,
          message,
          duration,
        },
      ]);

      if (duration > 0) {
        window.setTimeout(() => {
          remove(id);
        }, duration);
      }
    },
    [remove],
  );

  const success = useCallback(
    (options: ToastOptions) => {
      toast('success', options);
    },
    [toast],
  );

  const error = useCallback(
    (options: ToastOptions) => {
      toast('error', options);
    },
    [toast],
  );

  const warning = useCallback(
    (options: ToastOptions) => {
      toast('warning', options);
    },
    [toast],
  );

  const info = useCallback(
    (options: ToastOptions) => {
      toast('info', options);
    },
    [toast],
  );

  const value = useMemo(
    () => ({
      toast,
      success,
      error,
      warning,
      info,
      remove,
      clear,
    }),
    [toast, success, error, warning, info, remove, clear],
  );
  useEffect(() => {
    const handleApiError = (event: Event) => {
      const { title, message } = (event as CustomEvent<ApiErrorInfo>).detail;

      error({ title, message, duration: 3000 });
    };

    window.addEventListener(API_ERROR_EVENT, handleApiError);

    return () => {
      window.removeEventListener(API_ERROR_EVENT, handleApiError);
    };
  }, []);
  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="pointer-events-none fixed top-5 right-5 z-[9999] flex w-auto flex-col items-end gap-3">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={remove} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
