import { axiosAuth } from '@/shared/api/axios-auth';
import { ApiPath } from '@/shared/api/api-path.constant';
import type {
  GetProfileResponse,
  ProfileUpdate,
} from './types/profile-response.types';
import type { ApiResponse } from '@/shared/types/api-response.types';

export const profileApi = {
  async getMe() {
    const { data } = await axiosAuth.get<ApiResponse<GetProfileResponse>>(
      `${ApiPath.PROFILE}/me`,
    );
    return data.data;
  },
  async updateMe(body: ProfileUpdate) {
    const { data } = await axiosAuth.put<ApiResponse<GetProfileResponse>>(
      `${ApiPath.PROFILE}/me`,
      body,
    );
    return data.data;
  },
};
