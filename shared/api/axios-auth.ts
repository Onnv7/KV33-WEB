import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

import { axiosPublic } from './axios-public';
import { tokenStore } from '@/shared/storage/token';
import { normalizeAxiosError } from '@/shared/errors/normalize-error';
import { emitApiError, getApiErrorMessage } from '@/shared/errors/api-error';
import { RouteConstant } from '@/shared/constants/route.constant';

let refreshPromise: Promise<string> | null = null;

export const axiosAuth = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

axiosAuth.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const accessToken = tokenStore.get();

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

axiosAuth.interceptors.response.use(
  (response) => {
    return response;
  },

  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Không phải 401
    if (error.response?.status !== 401) {
      const errorInfo = getApiErrorMessage(error);

      emitApiError(errorInfo);
      return Promise.reject(normalizeAxiosError(error));
    }

    // Request này đã retry rồi
    if (originalRequest._retry) {
      tokenStore.clear();
      window.location.href = RouteConstant.login.route;
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Nếu nhiều request cùng lúc bị 401,
      // tất cả dùng chung 1 refresh request
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken();
      }

      const newAccessToken = await refreshPromise;

      tokenStore.set(newAccessToken);

      // Gắn token mới vào request cũ
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      // Gọi lại request ban đầu
      return axiosAuth(originalRequest);
    } catch (refreshError) {
      tokenStore.clear();

      return Promise.reject(refreshError);
    } finally {
      refreshPromise = null;
    }
  },
);

// =========================
// REFRESH
// =========================

async function refreshAccessToken(): Promise<string> {
  const response = await axiosPublic.get<{
    data: {
      accessToken: string;
    };
  }>('/auth/refresh-token');

  return response.data.data.accessToken;
}
