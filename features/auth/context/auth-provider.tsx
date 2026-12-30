'use client';
import {
  createContext,
  ReactNode,
  useEffect,
  useEffectEvent,
  useState,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { authService } from '@/features/auth/auth.service';
import { profileService } from '@/features/profile/profile.service';
import { tokenStore } from '@/shared/storage/token';
import { localStore } from '@/shared/storage/local-storage';
import { RouteConstant } from '@/shared/constants/route.constant';
import type { AuthContextValue, UserAuthData } from './auth-provider.type';
import { FirstPasswordChange } from '../components/first-password-change';

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserAuthData | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const isSharePage = pathname.startsWith(`${RouteConstant.share.route}/`);
  const logout = () => {
    setUser(null);
    setAccessToken(null);
    setIsAuthenticated(false);
    setIsLoading(false);
    tokenStore.clear();
    localStore.remove('account-id');
    router.replace(RouteConstant.login.route);
  };
  const login: AuthContextValue['login'] = async (data) => {
    const result = await authService.handleOnLogin(data);
    try {
      const profile = await profileService.getMe();
      setAccessToken(tokenStore.get() ?? result.accessToken);
      setUser({
        accountId: profile.id,
        mustChangePassword: profile.mustChangePassword,
        firstName: profile.firstName,
        lastName: profile.lastName,
        role: profile.role,
      });
      setIsAuthenticated(true);
      setIsLoading(false);
    } catch (error) {
      tokenStore.clear();
      throw error;
    }
  };
  const restoreSession = useEffectEvent(async () => {
    if (!tokenStore.get()) {
      logout();
      return;
    }
    try {
      const profile = await profileService.getMe();
      setAccessToken(tokenStore.get());
      setUser({
        accountId: profile.id,
        mustChangePassword: profile.mustChangePassword,
        firstName: profile.firstName,
        lastName: profile.lastName,
        role: profile.role,
      });
      setIsAuthenticated(true);
      setIsLoading(false);
    } catch {
      logout();
    }
  });
  useEffect(() => {
    if (!isSharePage) {
      void Promise.resolve().then(() => restoreSession());
    }
  }, [isSharePage]);
  return (
    <AuthContext.Provider
      value={{ user, accessToken, isAuthenticated, isLoading, login, logout }}
    >
      {user?.mustChangePassword ? <FirstPasswordChange logout={logout} onSuccess={async () => {
        const profile = await profileService.getMe();
        setUser({ accountId: profile.id, firstName: profile.firstName, lastName: profile.lastName, role: profile.role, mustChangePassword: profile.mustChangePassword });
      }} /> : children}
    </AuthContext.Provider>
  );
}
