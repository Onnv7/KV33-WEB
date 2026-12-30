import { getAdapter, isAxiosError, type AxiosRequestConfig } from 'axios';
import { axiosAuth } from './axios-auth';

export const blobRequest = {
  responseType: 'blob',
  adapter: async (config) => {
    try {
      return await getAdapter(axiosAuth.defaults.adapter)(config);
    } catch (error) {
      if (isAxiosError(error) && error.response?.data instanceof Blob) {
        const body = await error.response.data.text();
        try {
          error.response.data = JSON.parse(body);
        } catch {
          error.response.data = body;
        }
      }
      throw error;
    }
  },
} satisfies AxiosRequestConfig;
