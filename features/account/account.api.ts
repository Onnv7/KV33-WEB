import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';

export type Officer = {
  id: string;
  fullName: string;
};

export const accountApi = {
  async getOfficers() {
    const { data } = await axiosAuth.get<ApiResponse<Officer[]>>(
      `${ApiPath.INSPECTION}/officers`,
    );
    return data.data;
  },
};
