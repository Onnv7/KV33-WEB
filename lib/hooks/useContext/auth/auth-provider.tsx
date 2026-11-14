'use client';

import { createContext, ReactNode, useEffect, useState } from 'react';
import { authService } from '../../../features/auth/auth.service';
import { tokenStore } from '../../../store/token';
import { profile } from 'console';
import { localStore } from '../../../store/local-storage';
import { set } from 'zod';
import { AuthContextValue, UserAuthData } from './auth-provider.type';
import { useRouter } from 'next/navigation';
import { profileService } from '../../../features/profile/profile.service';
import { RouteConstant } from '../../../constant/route.constant';

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserAuthData | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();

  const login: AuthContextValue['login'] = async (data) => {
    const responseData = await authService.handleOnLogin({ ...data });

    const { accessToken, accountId } = responseData;

    tokenStore.set(accessToken);
    localStore.set('account-id', accountId);

    setAccessToken(accessToken);

    const profile = await profileService.getProfile(String(accountId));

    setUser({
      accountId,
      firstName: profile.firstName,
      lastName: profile.lastName,
      roles: profile.roles,
    });

    setIsAuthenticated(true);
    setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
    setAccessToken(null);
    setIsAuthenticated(false);
    setIsLoading(false);
    tokenStore.clear();
    localStore.remove('account-id');
    router.replace('/');
  };

  const value: AuthContextValue = {
    user,
    accessToken,
    isAuthenticated,
    isLoading,
    login,
    logout,
  };
  useEffect(() => {
    const checkAuth = async () => {
      const accessToken = tokenStore.get();
      const accountId = localStore.get('account-id');
      if (accessToken && accountId) {
        setAccessToken(accessToken);
        const profile = await profileService.getProfile(String(accountId));
        if (!profile) {
          localStore.clear();
          tokenStore.clear();
          router.replace(RouteConstant.login.route);
        }
        setUser({
          accountId: accountId,
          firstName: profile.firstName,
          lastName: profile.lastName,
          roles: profile.roles,
        });
        setIsAuthenticated(true);
        setIsLoading(false);
      } else {
        logout();
      }
    };
    checkAuth();
  }, []);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
