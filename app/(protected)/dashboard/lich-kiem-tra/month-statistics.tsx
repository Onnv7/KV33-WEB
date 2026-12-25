'use client';

import {
  AlertTriangle,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock,
} from 'lucide-react';
import { useState, type ElementType } from 'react';
import type {
  InspectionCounters,
  InspectionStatistics,
} from '@/lib/features/inspection/inspection.types';
import {
  formatStatMonth,
  type StatMonth,
} from '@/lib/features/inspection/schedule-month';

type StatItem = {
  key: keyof InspectionCounters;
  label: string;
  icon: ElementType;
  toneClass: string;
};

const STAT_ITEMS: StatItem[] = [
  {
    key: 'registered',
    label: 'Đã đăng ký',
    icon: CalendarCheck,
    toneClass: 'bg-sky-500/10 text-sky-700',
  },
  {
    key: 'reported',
    label: 'Đã báo cáo',
    icon: CheckCircle2,
    toneClass: 'bg-emerald-500/10 text-emerald-700',
  },
  {
    key: 'overdue',
    label: 'Quá hạn',
    icon: AlertTriangle,
    toneClass: 'bg-red-500/10 text-red-700',
  },
  {
    key: 'rescheduled',
    label: 'Đã dời lịch',
    icon: CalendarClock,
    toneClass: 'bg-violet-500/10 text-violet-700',
  },
  {
    key: 'late',
    label: 'Báo bù',
    icon: Clock,
    toneClass: 'bg-amber-500/10 text-amber-700',
  },
];

function formatCount(value: number) {
  return value.toLocaleString('vi-VN');
}

type MonthStatisticsProps = {
  month: StatMonth;
  data?: InspectionStatistics;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  showOfficerBreakdown: boolean;
};

export function MonthStatistics({
  month,
  data,
  loading,
  error,
  onRetry,
  showOfficerBreakdown,
}: MonthStatisticsProps) {
  const [expanded, setExpanded] = useState(false);

  if (error) {
    return (
      <div
        role="alert"
        className="border-border bg-card text-destructive flex shrink-0 flex-wrap items-center gap-2 rounded-xl border px-3 py-2 text-sm"
      >
        <span>Không thể tải số liệu {formatStatMonth(month)}.</span>
        <button
          type="button"
          onClick={onRetry}
          className="border-border text-foreground hover:bg-muted inline-flex h-8 items-center rounded-lg border px-3 text-xs font-medium transition"
        >
          Thử lại
        </button>
      </div>
    );
  }

  const canExpand = showOfficerBreakdown && (data?.officers.length ?? 0) > 0;

  return (
    <section
      aria-label={`Số liệu ${formatStatMonth(month)}`}
      className="border-border bg-card shrink-0 rounded-xl border p-2.5"
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {STAT_ITEMS.map(({ key, label, icon: Icon, toneClass }) => (
          <div
            key={key}
            className="border-border/70 bg-muted/30 flex min-w-0 items-center gap-2.5 rounded-lg border px-2.5 py-2"
          >
            <div
              className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${toneClass}`}
            >
              <Icon size={16} aria-hidden />
            </div>
            <div className="min-w-0">
              <p className="text-muted-foreground truncate text-xs">{label}</p>
              <p className="text-foreground text-base leading-tight font-semibold tabular-nums">
                {loading || !data ? '—' : formatCount(data.total[key])}
              </p>
            </div>
          </div>
        ))}
      </div>

      {canExpand && data && (
        <div className="mt-2">
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((current) => !current)}
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs font-medium transition"
          >
            <ChevronDown
              size={14}
              aria-hidden
              className={`transition-transform ${expanded ? 'rotate-180' : ''}`}
            />
            {expanded ? 'Ẩn số liệu theo cán bộ' : 'Xem số liệu theo cán bộ'} (
            {data.officers.length})
          </button>

          {expanded && (
            <div className="border-border mt-2 max-h-52 overflow-auto rounded-lg border">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-muted/60 sticky top-0">
                  <tr>
                    <th className="text-muted-foreground px-3 py-1.5 font-semibold">
                      Cán bộ
                    </th>
                    {STAT_ITEMS.map((item) => (
                      <th
                        key={item.key}
                        className="text-muted-foreground px-2 py-1.5 text-right font-semibold whitespace-nowrap"
                      >
                        {item.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-border divide-y">
                  {data.officers.map((officer) => (
                    <tr key={officer.accountId} className="hover:bg-muted/30">
                      <td className="text-foreground px-3 py-1.5 font-medium">
                        {officer.officerName}
                      </td>
                      {STAT_ITEMS.map((item) => (
                        <td
                          key={item.key}
                          className="text-foreground px-2 py-1.5 text-right tabular-nums"
                        >
                          {formatCount(officer[item.key])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
