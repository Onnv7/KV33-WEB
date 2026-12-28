import { axiosAuth } from '@/shared/api/axios-auth';
import { axiosPublic } from '@/shared/api/axios-public';
import { ApiPath } from '@/shared/api/api-path.constant';
import { LoginRequest } from './types/auth-request.types';
import {
  LoginResponse,
  RefreshTokenResponse,
} from './types/auth-response.types';
import { ApiResponse } from '@/shared/types/api-response.types';

export const authApi = {
  changePassword: async (body: {
    oldPassword: string;
    newPassword: string;
  }) => {
    const { data } = await axiosAuth.patch<ApiResponse<unknown>>(
      `${ApiPath.AUTH}/change-password`,
      body,
    );
    return data.data;
  },
  login: async (body: LoginRequest) => {
    const { data } = await axiosPublic.post<ApiResponse<LoginResponse>>(
      ApiPath.AUTH + '/login',
      body,
    );

    return data.data;
  },

  refreshToken: async () => {
    const { data } = await axiosPublic.get<ApiResponse<RefreshTokenResponse>>(
      ApiPath.AUTH + '/refresh-token',
    );
    return data.data;
  },
};
