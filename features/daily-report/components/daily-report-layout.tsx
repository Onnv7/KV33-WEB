'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/features/auth/context/use-auth';
import { Role } from '@/shared/constants/enum.constant';
import { RouteConstant } from '@/shared/constants/route.constant';
import { DailyReportProvider } from '../context/daily-report-context';
import {
  scrollableTabRowClass,
  useActiveTabScroll,
} from './scrollable-tab-row';

const sections = [
  {
    label: 'Công tác kiểm tra',
    href: RouteConstant.dashboard.dailyReport.inspections,
  },
  {
    label: 'Xử phạt vi phạm',
    href: RouteConstant.dashboard.dailyReport.penalties,
  },
  {
    label: 'Tuyên truyền',
    href: RouteConstant.dashboard.dailyReport.outreach,
  },
  {
    label: 'Số liệu ngày',
    href: RouteConstant.dashboard.dailyReport.figures,
  },
];

const wordSection = {
  label: 'Báo cáo Word',
  href: RouteConstant.dashboard.dailyReport.word,
};

export default function DailyReportLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const navRef = useActiveTabScroll<HTMLElement>(pathname);
  const { user, isLoading } = useAuth();
  const isAdmin = user?.role === Role.ADMIN;
  if (!isLoading && !isAdmin && pathname === wordSection.href)
    return <p className="text-sm">Bạn không có quyền xem trang này.</p>;

  const visibleSections = isAdmin ? [...sections, wordSection] : sections;
  return (
    <section className="flex h-full min-w-0 flex-col gap-3">
      <DailyReportProvider
        nav={
          <nav
            ref={navRef}
            aria-label="Nhóm báo cáo ngày"
            className={`-mb-px flex gap-1 ${scrollableTabRowClass}`}
          >
            {visibleSections.map(({ label, href }) => (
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
        }
      >
        <div className="min-h-0 min-w-0 flex-1">{children}</div>
      </DailyReportProvider>
    </section>
  );
}
