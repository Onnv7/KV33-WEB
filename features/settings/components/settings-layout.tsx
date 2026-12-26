'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/features/auth/context/use-auth';
import { Role } from '@/shared/constants/enum.constant';
import { RouteConstant } from '@/shared/constants/route.constant';

const sections = [
  {
    label: 'Báo cáo ngày',
    href: RouteConstant.dashboard.settings.dailyReport,
  },
  {
    label: 'Cấu hình danh mục',
    href: RouteConstant.dashboard.settings.catalogs,
  },
  {
    label: 'Cột dữ liệu',
    href: RouteConstant.dashboard.settings.columns,
  },
];

export default function SettingsLayout({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  if (isLoading)
    return (
      <p role="status" className="text-sm">
        Đang tải tài khoản…
      </p>
    );
  if (user?.role !== Role.ADMIN)
    return <p className="text-sm">Bạn không có quyền xem cài đặt.</p>;
  return (
    <section className="min-w-0 flex-1 space-y-3">
      <nav
        aria-label="Nhóm cài đặt"
        className="border-border flex flex-wrap gap-1 border-b"
      >
        {sections.map(({ label, href }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? 'page' : undefined}
            className={`border-b-2 px-3 py-2 text-sm font-medium transition ${
              pathname === href
                ? 'border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground border-transparent'
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
      {children}
    </section>
  );
}
