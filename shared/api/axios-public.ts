import axios, { AxiosError } from 'axios';
import { rejectApiError } from '@/shared/errors/api-error';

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
    return rejectApiError(error);
  },
);
