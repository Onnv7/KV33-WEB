import { authApi } from './auth.api';
import { tokenStore } from '@/shared/storage/token';
import { LoginFormData } from './schemas/login.schema';

export const authService = {
  handleOnLogin: async (data: LoginFormData) => {
    const response = await authApi.login(data);
    if (response) {
      tokenStore.set(response.accessToken);
    }

    return response;
  },

  handleRefreshToken: async () => {
    const response = await authApi.refreshToken();
    return response;
  },
};
