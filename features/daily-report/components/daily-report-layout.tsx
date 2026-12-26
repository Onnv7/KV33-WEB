'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { RouteConstant } from '@/shared/constants/route.constant';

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

export default function DailyReportLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  return (
    <section className="flex h-full min-w-0 flex-col gap-3">
      <h1 className="shrink-0 text-2xl font-bold">Báo cáo ngày</h1>
      <nav
        aria-label="Nhóm báo cáo ngày"
        className="border-border flex shrink-0 flex-wrap gap-1 border-b"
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
      <div className="min-h-0 min-w-0 flex-1">{children}</div>
    </section>
  );
}
