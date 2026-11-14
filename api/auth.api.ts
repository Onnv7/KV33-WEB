import { axiosPublic } from '../lib/axios/public';
import { ApiPath } from '../lib/constant/api.constant';
import { LoginRequest } from '../lib/features/auth/types/auth-request.types';
import {
  LoginResponse,
  RefreshTokenResponse,
} from '../lib/features/auth/types/auth-response.types';
import { ApiResponse } from '../lib/types/api-response.types';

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
