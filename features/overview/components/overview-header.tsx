import { Building2, CalendarDays, Clock, Layers } from 'lucide-react';
import { windowTimes } from '@/features/daily-report/components/report-window';
import type { ReportWindow } from '@/features/daily-report/types/report.types';
import { formatDate } from '@/shared/format-date';
import type { OverviewBatch } from '../types/overview.types';

const weekdayNames = [
  'Chủ nhật',
  'Thứ hai',
  'Thứ ba',
  'Thứ tư',
  'Thứ năm',
  'Thứ sáu',
  'Thứ bảy',
];

function asReportWindow(value: unknown): ReportWindow | undefined {
  return value !== null &&
    typeof value === 'object' &&
    'isOpen' in value &&
    typeof value.isOpen === 'boolean'
    ? (value as ReportWindow)
    : undefined;
}

function weekdayOf(day: string) {
  return weekdayNames[new Date(`${day}T00:00:00.000Z`).getUTCDay()] ?? '';
}

function HeaderItem({
  icon: Icon,
  label,
  children,
  iconClassName = 'text-muted-foreground',
}: {
  icon: typeof Clock;
  label: string;
  children: React.ReactNode;
  iconClassName?: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2">
      <Icon
        size={18}
        aria-hidden
        className={`mt-0.5 shrink-0 ${iconClassName}`}
      />
      <div className="min-w-0">
        <p className="text-muted-foreground text-xs">{label}</p>
        <p className="text-sm font-medium wrap-anywhere">{children}</p>
      </div>
    </div>
  );
}

export function OverviewHeader({
  today,
  batch,
  reportWindow,
  managed,
  managedLabel,
}: {
  today: string;
  batch: OverviewBatch;
  reportWindow: unknown;
  managed: number;
  managedLabel: string;
}) {
  const windowState = asReportWindow(reportWindow);
  const { label, changeText } = windowTimes(windowState);
  return (
    <section className="border-border bg-card grid gap-3 rounded-xl border p-3 shadow-sm sm:grid-cols-2 xl:grid-cols-4">
      <HeaderItem icon={CalendarDays} label="Hôm nay">
        {weekdayOf(today)}, {formatDate(today)}
      </HeaderItem>
      <HeaderItem icon={Layers} label="Đợt quản lý">
        {batch ? batch.name : 'Chưa có đợt quản lý đang mở'}
      </HeaderItem>
      <HeaderItem
        icon={Clock}
        label="Nhập báo cáo"
        iconClassName={
          windowState?.isOpen ? 'text-emerald-600' : 'text-muted-foreground'
        }
      >
        {windowState ? label : 'Chưa rõ'}
        {windowState && changeText && (
          <span className="text-muted-foreground font-normal tabular-nums">
            {' '}
            · {changeText}
          </span>
        )}
      </HeaderItem>
      <HeaderItem icon={Building2} label={managedLabel}>
        {managed.toLocaleString('vi-VN')} cơ sở
      </HeaderItem>
    </section>
  );
}
