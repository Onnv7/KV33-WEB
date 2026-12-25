'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/context/use-auth';
import LoadingSpinner from '@/shared/ui/loading-overlay';
import { RouteConstant } from '@/shared/constants/route.constant';

export default function AuthGuard({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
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
