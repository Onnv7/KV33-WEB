import { axiosAuth } from '@/shared/api/axios-auth';
import { ApiPath } from '@/shared/api/api-path.constant';
import { GetProfileResponse } from './types/profile-response.types';
import { ApiResponse } from '@/shared/types/api-response.types';

export const profileApi = {
  async getProfile(accountId: string) {
    const { data } = await axiosAuth.get<ApiResponse<GetProfileResponse>>(
      `${ApiPath.PROFILE}/${accountId}`,
    );
    return data.data;
  },
};
