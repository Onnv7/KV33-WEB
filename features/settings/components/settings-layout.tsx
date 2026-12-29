'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/features/auth/context/use-auth';
import { Role } from '@/shared/constants/enum.constant';
import { RouteConstant } from '@/shared/constants/route.constant';
import {
  scrollableTabRowClass,
  useActiveTabScroll,
} from '@/features/daily-report/components/scrollable-tab-row';

const sections = [
  {
    label: 'Báo cáo ngày',
    href: RouteConstant.dashboard.settings.dailyReport,
  },
  {
    label: 'Cột dữ liệu',
    href: RouteConstant.dashboard.settings.columns,
  },
  {
    label: 'Báo cáo Word',
    href: RouteConstant.dashboard.settings.dailyWord,
  },
];

export default function SettingsLayout({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const navRef = useActiveTabScroll<HTMLElement>(pathname);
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
        ref={navRef}
        aria-label="Nhóm cài đặt"
        className={`border-border flex gap-1 border-b ${scrollableTabRowClass}`}
      >
        {sections.map(({ label, href }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? 'page' : undefined}
            className={`shrink-0 border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap transition ${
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
