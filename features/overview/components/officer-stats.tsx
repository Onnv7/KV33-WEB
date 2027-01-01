'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { LoadError } from '@/features/daily-report/components/report-controls';
import { formatDate } from '@/shared/format-date';
import { useResource } from '@/shared/hooks/use-resource';
import { getOfficerStats } from '../overview.api';
import type {
  OfficerStatsRow,
  OfficerStatsView,
  PeriodCounts,
} from '../types/overview.types';

type Period = keyof PeriodCounts;

const periods: { id: Period; label: string; name: string }[] = [
  { id: 'day', label: 'Ngày', name: 'Trong ngày' },
  { id: 'week', label: 'Tuần', name: 'Trong tuần' },
  { id: 'month', label: 'Tháng', name: 'Trong tháng' },
  { id: 'range', label: 'Khoảng ngày', name: 'Từ ngày đến ngày' },
];

const dateClass =
  'border-border focus:border-primary h-8 rounded-lg border bg-white px-2.5 text-sm tabular-nums outline-none';

const number = (value: number) => value.toLocaleString('vi-VN');

function shiftDay(day: string, offset: number) {
  const date = new Date(`${day}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function periodRange(view: OfficerStatsView, period: Period) {
  const { from, to } = view.periods[period];
  return from === to
    ? formatDate(from)
    : `${formatDate(from)} – ${formatDate(to)}`;
}

function sum(rows: OfficerStatsRow[], pick: (row: OfficerStatsRow) => number) {
  return rows.reduce((total, row) => total + pick(row), 0);
}

function Meter({
  value,
  max,
  tone,
}: {
  value: number;
  max: number;
  tone: 'sky' | 'orange';
}) {
  return (
    <div className="flex items-center justify-end gap-3">
      <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-slate-100 sm:block">
        <div
          className={`h-full rounded-full ${tone === 'sky' ? 'bg-sky-500' : 'bg-orange-500'}`}
          style={{ width: `${max ? (value / max) * 100 : 0}%` }}
        />
      </div>
      <span
        className={`w-8 text-right tabular-nums ${value ? 'font-semibold' : 'text-slate-300'}`}
      >
        {number(value)}
      </span>
    </div>
  );
}

function Managed({ managed }: Pick<OfficerStatsRow, 'managed'>) {
  return (
    <div className="text-right">
      <span className="font-semibold tabular-nums">
        {number(managed.active)}
      </span>
      <div className="text-muted-foreground mt-0.5 text-xs tabular-nums">
        <span className={managed.new ? 'text-emerald-600' : ''}>
          +{number(managed.new)} mới
        </span>
        <span className="mx-1.5 text-slate-300">·</span>
        <span className={managed.ended ? 'font-medium text-rose-600' : ''}>
          {number(managed.ended)} kết thúc
        </span>
      </div>
    </div>
  );
}

export function OfficerStats({ today }: { today: string }) {
  const [day, setDay] = useState(today);
  const [period, setPeriod] = useState<Period>('day');
  const [from, setFrom] = useState(shiftDay(today, -6));
  const [to, setTo] = useState(today);
  const range = from <= to ? { from, to } : { from: to, to: from };
  const { data, error, loading, retry } = useResource(
    `overview-officers:${day}:${range.from}:${range.to}`,
    () => getOfficerStats(day, range),
  );
  const rows = [...(data?.officers ?? [])].sort(
    (left, right) =>
      right.registered[period] - left.registered[period] ||
      right.penalties[period] - left.penalties[period] ||
      left.name.localeCompare(right.name, 'vi'),
  );
  const maxRegistered = Math.max(
    0,
    ...rows.map((row) => row.registered[period]),
  );
  const maxPenalties = Math.max(0, ...rows.map((row) => row.penalties[period]));
  const current = periods.find(({ id }) => id === period) ?? periods[0];

  return (
    <section className="border-border bg-card rounded-xl border shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 p-4 pb-3">
        <div>
          <h2 className="text-base font-semibold">Số liệu theo cán bộ</h2>
          <p className="text-muted-foreground mt-0.5 text-xs">
            {current.name}
            {data ? ` · ${periodRange(data, period)}` : ''}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Kỳ thống kê"
            className="inline-flex rounded-lg bg-slate-100 p-1"
          >
            {periods.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={period === id}
                onClick={() => setPeriod(id)}
                className={`min-w-14 rounded-md px-3 py-1 text-sm transition ${
                  period === id
                    ? 'text-foreground bg-white font-semibold shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {period === 'range' ? (
            <div className="inline-flex items-center gap-1.5 text-sm">
              <span className="text-muted-foreground text-xs">Từ</span>
              <input
                type="date"
                value={from}
                max={to}
                onChange={(event) =>
                  event.target.value && setFrom(event.target.value)
                }
                aria-label="Từ ngày"
                className={dateClass}
              />
              <span className="text-muted-foreground text-xs">đến</span>
              <input
                type="date"
                value={to}
                min={from}
                max="9999-12-31"
                onChange={(event) =>
                  event.target.value && setTo(event.target.value)
                }
                aria-label="Đến ngày"
                className={dateClass}
              />
            </div>
          ) : (
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                aria-label="Ngày trước"
                onClick={() => setDay(shiftDay(day, -1))}
                className="text-muted-foreground hover:text-foreground flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100"
              >
                <ChevronLeft size={16} />
              </button>
              <input
                type="date"
                value={day}
                max="9999-12-31"
                onChange={(event) =>
                  event.target.value && setDay(event.target.value)
                }
                aria-label="Ngày xem số liệu"
                className="border-border focus:border-primary h-8 rounded-lg border bg-white px-2.5 text-sm tabular-nums outline-none"
              />
              <button
                type="button"
                aria-label="Ngày sau"
                onClick={() => setDay(shiftDay(day, 1))}
                className="text-muted-foreground hover:text-foreground flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100"
              >
                <ChevronRight size={16} />
              </button>
              {day !== today && (
                <button
                  type="button"
                  onClick={() => setDay(today)}
                  className="border-border hover:bg-muted ml-1 h-8 rounded-lg border px-3 text-sm"
                >
                  Hôm nay
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {error ? (
        <div className="px-4 pb-4">
          <LoadError retry={retry}>
            Không tải được số liệu theo cán bộ.
          </LoadError>
        </div>
      ) : (
        <div className="max-h-[30rem] overflow-auto">
          <table className="w-full min-w-[44rem] table-fixed border-collapse text-sm">
            <colgroup>
              <col className="w-14" />
              <col />
              <col className="w-48" />
              <col className="w-56" />
              <col className="w-56" />
            </colgroup>
            <thead className="sticky top-0 z-10 bg-white">
              <tr className="border-border text-muted-foreground border-y text-xs">
                <th className="py-2.5 pl-4 text-left font-medium">STT</th>
                <th className="py-2.5 text-left font-medium">Cán bộ</th>
                <th className="py-2.5 pr-6 text-right font-medium">
                  <span className="block">Cơ sở hiện hành</span>
                  <span className="block text-[11px] font-normal text-slate-400">
                    {data?.batch ? `Theo đợt ${data.batch.name}` : 'Theo đợt'}
                  </span>
                </th>
                <th className="py-2.5 pr-6 text-right font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-sky-500" />
                    Cơ sở kiểm tra
                  </span>
                </th>
                <th className="py-2.5 pr-4 text-right font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-orange-500" />
                    Cơ sở xử phạt
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {loading && !data ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-muted-foreground py-12 text-center"
                  >
                    Đang tải…
                  </td>
                </tr>
              ) : rows.length ? (
                rows.map((row, index) => (
                  <tr
                    key={row.accountId}
                    className="border-border border-b last:border-b-0 hover:bg-slate-50"
                  >
                    <td className="text-muted-foreground py-2.5 pl-4 tabular-nums">
                      {index + 1}
                    </td>
                    <td className="py-2.5 font-medium">{row.name}</td>
                    <td className="py-2.5 pr-6">
                      <Managed managed={row.managed} />
                    </td>
                    <td className="py-2.5 pr-6">
                      <Meter
                        value={row.registered[period]}
                        max={maxRegistered}
                        tone="sky"
                      />
                    </td>
                    <td className="py-2.5 pr-4">
                      <Meter
                        value={row.penalties[period]}
                        max={maxPenalties}
                        tone="orange"
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="text-muted-foreground py-12 text-center"
                  >
                    Chưa có cán bộ
                  </td>
                </tr>
              )}
            </tbody>
            {rows.length > 0 && (
              <tfoot className="sticky bottom-0 bg-slate-50">
                <tr className="border-border border-t font-semibold">
                  <td className="py-2.5 pl-4" />
                  <td className="py-2.5">Tổng cộng</td>
                  <td className="py-2.5 pr-6">
                    <Managed
                      managed={{
                        active: sum(rows, (row) => row.managed.active),
                        new: sum(rows, (row) => row.managed.new),
                        ended: sum(rows, (row) => row.managed.ended),
                      }}
                    />
                  </td>
                  <td className="py-2.5 pr-6 text-right tabular-nums">
                    {number(sum(rows, (row) => row.registered[period]))}
                  </td>
                  <td className="py-2.5 pr-4 text-right tabular-nums">
                    {number(sum(rows, (row) => row.penalties[period]))}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}
      <p className="border-border text-muted-foreground border-t px-4 py-2.5 text-xs">
        Cơ sở hiện hành lấy theo đợt quản lý đang mở, không đổi theo ngày chọn.
        Cơ sở kiểm tra tính theo ngày kiểm tra đã đăng ký; tuần tính từ thứ Hai
        đến Chủ nhật; khoảng ngày tối đa 367 ngày.
      </p>
    </section>
  );
}
