'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/features/auth/context/use-auth';
import { Role } from '@/shared/constants/enum.constant';
import { currentSettingsSection } from '../settings-sections';

export default function SettingsLayout({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const section = currentSettingsSection(pathname);
  const allowed = section?.roles ?? [Role.ADMIN];
  if (isLoading)
    return (
      <p role="status" className="text-sm">
        Đang tải tài khoản…
      </p>
    );
  if (!user?.role || !allowed.includes(user.role))
    return <p className="text-sm">Bạn không có quyền xem cài đặt.</p>;
  return <section className="min-w-0 flex-1 space-y-3">{children}</section>;
}
