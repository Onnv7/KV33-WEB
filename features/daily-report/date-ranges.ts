import { todayInVietnam } from '@/features/inspection/schedule-month';
import { formatDate } from '@/shared/format-date';
import type { DateRange } from './types/report.types';

export const rangeLabels = {
  today: 'Hôm nay',
  week: 'Tuần này',
  month: 'Tháng này',
  year: 'Năm nay',
} as const;

export type RangePreset = keyof typeof rangeLabels;

const dayMilliseconds = 86_400_000;
const timeFormatter = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function dateOnly(day: string) {
  return new Date(`${day.slice(0, 10)}T00:00:00Z`);
}

function isoDay(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string) {
  return (dateOnly(to).getTime() - dateOnly(from).getTime()) / dayMilliseconds;
}

export function dateRange(
  preset: RangePreset,
  today = todayInVietnam(),
): DateRange {
  if (preset === 'today') return { from: today, to: today };
  const day = dateOnly(today);
  const year = day.getUTCFullYear();
  const month = day.getUTCMonth();
  if (preset === 'year') return { from: `${year}-01-01`, to: `${year}-12-31` };
  if (preset === 'month') {
    return {
      from: `${today.slice(0, 7)}-01`,
      to: isoDay(new Date(Date.UTC(year, month + 1, 0))),
    };
  }
  const daysSinceMonday = (day.getUTCDay() + 6) % 7;
  const monday = day.getTime() - daysSinceMonday * dayMilliseconds;
  return {
    from: isoDay(new Date(monday)),
    to: isoDay(new Date(monday + 6 * dayMilliseconds)),
  };
}

export function nextVietnamMidnight(now: Date) {
  const today = todayInVietnam(now);
  return new Date(`${today}T00:00:00+07:00`).getTime() + dayMilliseconds;
}

export function reportDay(value: string) {
  return value.length > 10 ? todayInVietnam(new Date(value)) : value;
}

export function reportDate(value: string | null) {
  return value ? formatDate(reportDay(value)) : 'Không';
}

export function hasDifferentInspectionDay(
  inspectedOn: string | null | undefined,
  scheduledOn: string,
) {
  return Boolean(
    inspectedOn && reportDay(inspectedOn) !== reportDay(scheduledOn),
  );
}

export function vietnamTime(value: Date) {
  return timeFormatter.format(value);
}
