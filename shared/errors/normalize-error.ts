// src/lib/errors/normalize-error.ts

import { AxiosError } from 'axios';

import { ApiErrorResponse, AppError } from './app-error';

export function normalizeAxiosError(error: AxiosError): AppError {
  // Request không nhận được response từ server
  if (!error.response) {
    return new AppError(0, {
      errorCode: 0,
      errorMessage: 'Network Error',
      subErrorCode: 0,
      subErrorMessage: 'Không thể kết nối đến máy chủ.',
    });
  }

  const statusCode = error.response.status;

  const data = error.response.data as Partial<ApiErrorResponse>;

  // Backend trả đúng format lỗi của hệ thống
  if (data.error) {
    return new AppError(statusCode, data.error, data.devError, data.timestamp);
  }

  // Backend trả lỗi nhưng không đúng format chuẩn
  return new AppError(
    statusCode,
    {
      errorCode: 0,
      errorMessage: 'Unknown Error',
      subErrorCode: 0,
      subErrorMessage: 'Đã xảy ra lỗi không xác định.',
    },
    data,
  );
}
