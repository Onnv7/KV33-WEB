'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/features/auth/context/use-auth';
import { Role } from '@/shared/constants/enum.constant';
import { RouteConstant } from '@/shared/constants/route.constant';
import { DailyReportProvider } from '../context/daily-report-context';

export default function DailyReportLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();
  if (!isLoading && user?.role !== Role.ADMIN && pathname === RouteConstant.dashboard.dailyReport.word)
    return <p className="text-sm">Bạn không có quyền xem trang này.</p>;

  return (
    <section className="flex h-full min-w-0 flex-col gap-3">
      <DailyReportProvider>
        <div className="min-h-0 min-w-0 flex-1">{children}</div>
      </DailyReportProvider>
    </section>
  );
}
