export type StatMonth = { year: number; month: number }; // month 1–12

const VIETNAM_TIME_ZONE = 'Asia/Ho_Chi_Minh';

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function parseIsoDate(value: string): {
  year: number;
  month: number;
  day: number;
} {
  const [year, month, day] = value.split('-').map(Number);
  return { year, month, day };
}

export function todayInVietnam(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: VIETNAM_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function shiftStatMonth(m: StatMonth, delta: number): StatMonth {
  const total = m.year * 12 + (m.month - 1) + delta;
  const year = Math.floor(total / 12);
  const month = (((total % 12) + 12) % 12) + 1;
  return { year, month };
}

export function currentStatMonth(today: string): StatMonth {
  const { year, month, day } = parseIsoDate(today);
  const base: StatMonth = { year, month };
  return day >= 15 ? shiftStatMonth(base, 1) : base;
}

export function statMonthRange(m: StatMonth): { from: string; to: string } {
  const prev = shiftStatMonth(m, -1);
  return {
    from: `${prev.year}-${pad2(prev.month)}-15`,
    to: `${m.year}-${pad2(m.month)}-14`,
  };
}

export function isSameStatMonth(a: StatMonth, b: StatMonth): boolean {
  return a.year === b.year && a.month === b.month;
}

export function formatIsoDateVi(date: string | null): string {
  if (!date) return '—';
  const [year, month, day] = date.split('-');
  if (!year || !month || !day) return '—';
  return `${day}/${month}/${year}`;
}

export function formatStatMonth(m: StatMonth): string {
  return `Tháng ${pad2(m.month)}/${m.year}`;
}

export function formatStatMonthRange(m: StatMonth): string {
  const { from, to } = statMonthRange(m);
  return `${formatIsoDateVi(from)} – ${formatIsoDateVi(to)}`;
}
