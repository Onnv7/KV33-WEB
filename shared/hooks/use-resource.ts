'use client';

import { useEffect, useRef, useState } from 'react';

type ResourceResult<T> = {
  data?: T;
  error: boolean;
  loading: boolean;
  retry: () => void;
};

type ResourceOptions<T> = {
  onSuccess?: (data: T) => void;
};

type State<T> =
  { key: string; status: 'ok'; data: T } | { key: string; status: 'error' };

export function useResource<T>(
  key: string | null,
  loader: () => Promise<T>,
  options?: ResourceOptions<T>,
): ResourceResult<T> {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State<T>>();
  const loaderRef = useRef(loader);
  const onSuccessRef = useRef(options?.onSuccess);

  useEffect(() => {
    loaderRef.current = loader;
    onSuccessRef.current = options?.onSuccess;
  });

  const requestKey = key === null ? null : `${key}::${attempt}`;

  useEffect(() => {
    if (requestKey === null) return;
    let active = true;
    loaderRef
      .current()
      .then((data) => {
        if (!active) return;
        setState({ key: requestKey, status: 'ok', data });
        onSuccessRef.current?.(data);
      })
      .catch(() => {
        if (!active) return;
        setState({ key: requestKey, status: 'error' });
      });
    return () => {
      active = false;
    };
  }, [requestKey]);

  const currentState =
    requestKey !== null && state?.key === requestKey ? state : undefined;

  return {
    data: currentState?.status === 'ok' ? currentState.data : undefined,
    error: currentState?.status === 'error',
    loading: requestKey !== null && !currentState,
    retry: () => setAttempt((current) => current + 1),
  };
}
