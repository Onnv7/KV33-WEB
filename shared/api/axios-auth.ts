import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

import { axiosPublic } from './axios-public';
import { tokenStore } from '@/shared/storage/token';
import { rejectApiError } from '@/shared/errors/api-error';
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

    if (error.response?.status !== 401) {
      return rejectApiError(error);
    }

    if (originalRequest._retry) {
      tokenStore.clear();
      window.location.href = RouteConstant.login.route;
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Concurrent 401 responses share one token refresh.
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken();
      }

      const newAccessToken = await refreshPromise;

      tokenStore.set(newAccessToken);

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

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
