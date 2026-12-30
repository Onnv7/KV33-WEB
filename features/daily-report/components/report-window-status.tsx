'use client';

import Link from 'next/link';
import { Settings } from 'lucide-react';
import { RouteConstant } from '@/shared/constants/route.constant';
import { useDailyReport } from '../context/daily-report-context';
import { windowTimes } from './report-window';

export function ReportWindowStatus() {
  const { isAdmin, reportWindow, refresh } = useDailyReport();
  const { data, error } = reportWindow;
  const { message, label, changeText } = windowTimes(data);
  const dot = error
    ? 'bg-amber-500'
    : data?.isOpen
      ? 'bg-emerald-500'
      : 'bg-slate-400';
  return (
    <div className="border-border bg-card ml-auto flex min-h-10 max-w-full items-center gap-2 rounded-lg border py-0.5 pr-1 pl-3 text-sm">
      <span aria-hidden className="relative flex size-2 shrink-0">
        {!error && data?.isOpen && (
          <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
        )}
        <span className={`relative size-2 rounded-full ${dot}`} />
      </span>
      {error ? (
        <div role="alert" className="flex flex-wrap items-center gap-x-2">
          <span>Không tải được giờ</span>
          <button
            type="button"
            className="text-primary hover:bg-muted cursor-pointer rounded-md px-2 py-1 font-medium"
            title="Không tải được giờ nhập báo cáo. Thử lại"
            aria-label="Không tải được giờ nhập báo cáo. Thử lại"
            onClick={refresh}
          >
            Thử lại
          </button>
        </div>
      ) : (
        <div
          role="status"
          title={message}
          aria-label={message}
          className="flex min-w-0 flex-wrap items-center gap-x-2 pr-2"
        >
          <span className="whitespace-nowrap">{label}</span>
          {changeText && (
            <>
              <span aria-hidden className="bg-border h-4 w-px" />
              <span className="text-muted-foreground whitespace-nowrap tabular-nums">
                {changeText}
              </span>
            </>
          )}
        </div>
      )}
      {isAdmin && (
        <Link
          href={RouteConstant.dashboard.settings.dailyReport}
          className="text-muted-foreground hover:bg-muted hover:text-foreground flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md transition"
          title="Cài đặt giờ nhập"
          aria-label="Cài đặt giờ nhập"
        >
          <Settings size={16} aria-hidden />
        </Link>
      )}
    </div>
  );
}
