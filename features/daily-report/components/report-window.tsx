import type { ReactNode } from 'react';
import { Clock } from 'lucide-react';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import { reportDate, vietnamTime } from '../date-ranges';
import type { ReportWindow } from '../types/report.types';
import { LoadError } from './report-controls';

export function WindowBar({
  data,
  error,
  children,
  refresh,
  compact = false,
}: {
  compact?: boolean;
  data?: ReportWindow;
  error: boolean;
  children?: ReactNode;
  refresh: () => void;
}) {
  const next = data ? new Date(data.nextChangeAt) : null;
  const knownTime = next && Number.isFinite(next.getTime()) ? next : null;
  const nextDay = knownTime && todayInVietnam(knownTime) !== todayInVietnam();
  const dayLabel = knownTime
    ? reportDate(knownTime.toISOString()).slice(0, 5)
    : '';
  return (
    <div
      className={
        compact
          ? 'flex w-full min-w-0 shrink-0 flex-col items-start gap-2 py-1 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:self-center'
          : 'border-border bg-card flex w-full min-w-0 shrink-0 flex-col items-start justify-between gap-2 rounded-lg border px-3 py-2 sm:flex-row sm:flex-wrap sm:items-center sm:py-1'
      }
    >
      {error ? (
        <LoadError retry={refresh}>Không tải được giờ nhập báo cáo.</LoadError>
      ) : (
        <p
          role="status"
          className="flex min-w-0 items-start gap-2 text-sm font-medium sm:items-center"
        >
          <Clock
            size={17}
            aria-hidden
            className={`mt-0.5 shrink-0 sm:mt-0 ${
              data?.isOpen ? 'text-emerald-600' : 'text-muted-foreground'
            }`}
          />
          <span className="min-w-0">
            {!data
              ? 'Đang tải giờ nhập báo cáo…'
              : data.isOpen
                ? `Đang mở nhập báo cáo${knownTime ? `, khóa lúc ${vietnamTime(knownTime)}${nextDay ? ` ngày ${dayLabel}` : ''}` : ''}`
                : `Đã khóa nhập báo cáo${knownTime ? `, mở lại lúc ${vietnamTime(knownTime)} ngày ${dayLabel}` : ''}`}
          </span>
        </p>
      )}
      {children}
    </div>
  );
}
