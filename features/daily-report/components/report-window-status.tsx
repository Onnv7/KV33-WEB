'use client';

import Link from 'next/link';
import { Clock, Settings } from 'lucide-react';
import { RouteConstant } from '@/shared/constants/route.constant';
import { Badge } from '@/shared/ui/badge';
import { useDailyReport } from '../context/daily-report-context';
import { secondaryButton } from './report-controls';
import { windowTimes } from './report-window';

export function ReportWindowStatus() {
  const { isAdmin, reportWindow, refresh } = useDailyReport();
  const { data, error } = reportWindow;
  const { message, shortMessage } = windowTimes(data);
  return (
    <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2">
      {error ? (
        <button
          type="button"
          className="text-destructive text-sm font-medium underline"
          title="Không tải được giờ nhập báo cáo."
          aria-label="Không tải được giờ nhập báo cáo. Thử lại"
          onClick={refresh}
        >
          Lỗi giờ nhập · Thử lại
        </button>
      ) : (
        <span role="status" title={message} aria-label={message}>
          <Badge tone={data?.isOpen ? 'emerald' : 'neutral'}>
            <Clock size={14} aria-hidden className="mr-1 shrink-0" />
            {shortMessage}
          </Badge>
        </span>
      )}
      {isAdmin && (
        <Link
          href={RouteConstant.dashboard.settings.dailyReport}
          className={secondaryButton}
        >
          <Settings size={16} aria-hidden />
          Cài đặt giờ nhập
        </Link>
      )}
    </div>
  );
}
