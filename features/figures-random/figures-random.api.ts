import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';
import type {
  RandomSettings,
  RandomSettingsBody,
} from './figures-random.types';

export const figuresRandomApi = {
  async get() {
    const { data } = await axiosAuth.get<ApiResponse<RandomSettings>>(
      ApiPath.FIGURES_RANDOM,
    );
    return data.data;
  },
  async save(body: RandomSettingsBody) {
    const { data } = await axiosAuth.put<ApiResponse<RandomSettings>>(
      ApiPath.FIGURES_RANDOM,
      body,
    );
    return data.data;
  },
  async run() {
    const { data } = await axiosAuth.post<ApiResponse<{ filled: number }>>(
      `${ApiPath.FIGURES_RANDOM}/run`,
    );
    return data.data;
  },
};
