import { profileApi } from '../../../api/profile.api';

export const profileService = {
  getProfile: async (accountId: string) => {
    const response = await profileApi.getProfile(accountId);
    return response;
  },
};
