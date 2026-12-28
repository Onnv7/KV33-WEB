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
          ? 'flex shrink-0 flex-wrap items-center gap-2 self-center py-1'
          : 'border-border bg-card flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-1'
      }
    >
      {error ? (
        <LoadError retry={refresh}>Không tải được giờ nhập báo cáo.</LoadError>
      ) : (
        <p
          role="status"
          className="flex items-center gap-2 text-sm font-medium"
        >
          <Clock
            size={17}
            aria-hidden
            className={
              data?.isOpen ? 'text-emerald-600' : 'text-muted-foreground'
            }
          />
          {!data
            ? 'Đang tải giờ nhập báo cáo…'
            : data.isOpen
              ? `Đang mở nhập báo cáo${knownTime ? `, khóa lúc ${vietnamTime(knownTime)}${nextDay ? ` ngày ${dayLabel}` : ''}` : ''}`
              : `Đã khóa nhập báo cáo${knownTime ? `, mở lại lúc ${vietnamTime(knownTime)} ngày ${dayLabel}` : ''}`}
        </p>
      )}
      {children}
    </div>
  );
}
