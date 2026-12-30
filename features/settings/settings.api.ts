import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';

export type AutomaticJob = {
  key: string;
  name: string;
  description: string;
  schedule: string;
  enabled: boolean;
  configurable: boolean;
  lastRunAt: string | null;
  lastResult: string | null;
  editPath: string | null;
};

export const settingsApi = {
  async jobs() {
    const { data } = await axiosAuth.get<ApiResponse<AutomaticJob[]>>(
      `${ApiPath.SETTINGS}/jobs`,
    );
    return data.data;
  },
};
