import { axiosAuth } from '../lib/axios/auth';
import { axiosPublic } from '../lib/axios/public';
import { ApiPath } from '../lib/constant/api.constant';
import { GetProfileResponse } from '../lib/features/profile/types/profile-response.types';
import { ApiResponse } from '../lib/types/api-response.types';

export const profileApi = {
  async getProfile(accountId: string) {
    const { data } = await axiosAuth.get<ApiResponse<GetProfileResponse>>(
      `${ApiPath.PROFILE}/${accountId}`,
    );
    return data.data;
  },
};
