import axios, { AxiosError } from 'axios';
import { normalizeAxiosError } from '@/shared/errors/normalize-error';
import { emitApiError, getApiErrorMessage } from '@/shared/errors/api-error';

export const axiosPublic = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

axiosPublic.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError) => {
    const errorInfo = getApiErrorMessage(error);

    emitApiError(errorInfo);
    return Promise.reject(normalizeAxiosError(error));
  },
);
