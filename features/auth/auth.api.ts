import { axiosPublic } from '@/shared/api/axios-public';
import { ApiPath } from '@/shared/api/api-path.constant';
import { LoginRequest } from './types/auth-request.types';
import {
  LoginResponse,
  RefreshTokenResponse,
} from './types/auth-response.types';
import { ApiResponse } from '@/shared/types/api-response.types';

export const authApi = {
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
