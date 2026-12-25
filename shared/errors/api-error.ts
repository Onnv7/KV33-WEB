import { normalizeAxiosError } from './normalize-error';
import { AxiosError } from 'axios';
import type { ApiErrorInfo } from '@/shared/types/api-error.types';
import { ERROR_CODE_MAP, SUB_ERROR_CODE_MAP } from './error-messages.constant';

interface ApiErrorResponse {
  error?: {
    errorCode?: number;
    subErrorCode?: number;
  };
}

const DEFAULT_ERROR: ApiErrorInfo = {
  title: 'Lỗi hệ thống',
  message: 'Đã xảy ra lỗi không mong muốn. Vui lòng thử lại sau.',
};

function getApiErrorMessage(error: unknown): ApiErrorInfo {
  if (!(error instanceof AxiosError)) {
    return DEFAULT_ERROR;
  }

  const data = error.response?.data as ApiErrorResponse | undefined;

  const errorCode = data?.error?.errorCode;
  const subErrorCode = data?.error?.subErrorCode;

  if (errorCode === undefined) {
    return DEFAULT_ERROR;
  }

  const errorInfo = ERROR_CODE_MAP[errorCode];

  if (!errorInfo) {
    return DEFAULT_ERROR;
  }

  return {
    title: errorInfo.title,
    message:
      (subErrorCode !== undefined
        ? SUB_ERROR_CODE_MAP[subErrorCode]
        : undefined) ?? errorInfo.message,
  };
}

export const API_ERROR_EVENT = 'api-error';

function emitApiError(errorInfo: ApiErrorInfo) {
  if (typeof window === 'undefined') return;

  window.dispatchEvent(
    new CustomEvent<ApiErrorInfo>(API_ERROR_EVENT, {
      detail: errorInfo,
    }),
  );
}

export function rejectApiError(error: AxiosError): Promise<never> {
  emitApiError(getApiErrorMessage(error));
  return Promise.reject(normalizeAxiosError(error));
}
