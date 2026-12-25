import { authApi } from './auth.api';
import { tokenStore } from '@/shared/storage/token';
import { localStore } from '@/shared/storage/local-storage';
import { LoginFormData } from './schemas/login.schema';

export const authService = {
  handleOnLogin: async (data: LoginFormData) => {
    const response = await authApi.login(data);
    if (response) {
      tokenStore.set(response.accessToken);
      localStore.set('account-id', response.accountId);
    }

    return response;
  },

  handleRefreshToken: async () => {
    const response = await authApi.refreshToken();
    return response;
  },
};
