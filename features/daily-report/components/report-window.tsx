import { todayInVietnam } from '@/features/inspection/schedule-month';
import { reportDate, vietnamTime } from '../date-ranges';
import type { ReportWindow } from '../types/report.types';

export function windowTimes(data?: ReportWindow) {
  const next = data?.nextChangeAt ? new Date(data.nextChangeAt) : null;
  const knownTime = next && Number.isFinite(next.getTime()) ? next : null;
  const nextDay = knownTime && todayInVietnam(knownTime) !== todayInVietnam();
  const dayLabel = knownTime
    ? reportDate(knownTime.toISOString()).slice(0, 5)
    : '';
  const time = knownTime ? vietnamTime(knownTime) : '';
  const message = !data
    ? 'Đang tải giờ nhập báo cáo…'
    : data.isOpen
      ? `Đang mở nhập báo cáo${knownTime ? `, khóa lúc ${time}${nextDay ? ` ngày ${dayLabel}` : ''}` : ''}`
      : `Đã khóa nhập báo cáo${knownTime ? `, mở lại lúc ${time} ngày ${dayLabel}` : ''}`;
  const label = !data ? 'Đang tải…' : data.isOpen ? 'Đang mở' : 'Đã khóa';
  const changeText = !knownTime
    ? ''
    : data?.isOpen
      ? `Khóa lúc ${time}${nextDay ? ` · ${dayLabel}` : ''}`
      : `Mở lúc ${time} · ${dayLabel}`;
  return { message, label, changeText };
}

