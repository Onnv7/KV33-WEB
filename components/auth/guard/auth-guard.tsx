'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../lib/hooks/useContext/auth/use-auth';
import LoadingSpinner from '../../ui/loading-overlay';
import { RouteConstant } from '../../../lib/constant/route.constant';

export default function AuthGuard({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(RouteConstant.login.route);
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return <LoadingSpinner isLoading={isLoading} />;
  }
  return <>{children}</>;
}
