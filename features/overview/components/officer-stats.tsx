'use client';

import { useState } from 'react';
import { LoadError } from '@/features/daily-report/components/report-controls';
import { formatDate } from '@/shared/format-date';
import { useResource } from '@/shared/hooks/use-resource';
import { getOfficerStats } from '../overview.api';
import type { OfficerStatsRow } from '../types/overview.types';

type Range = { from: string; to: string };

const dateClass =
  'border-border focus:border-primary h-8 rounded-lg border bg-white px-2.5 text-sm tabular-nums outline-none';

const number = (value: number) => value.toLocaleString('vi-VN');
const money = (value: number) =>
  `${Math.round(value).toLocaleString('vi-VN')} đ`;

function shiftDay(day: string, offset: number) {
  const date = new Date(`${day}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function presets(today: string): { id: string; label: string; range: Range }[] {
  return [
    { id: 'week', label: 'Tuần này', range: thisWeek(today) },
    {
      id: 'month',
      label: 'Tháng này',
      range: { from: `${today.slice(0, 7)}-01`, to: today },
    },
  ];
}

function thisWeek(today: string): Range {
  const weekday = (new Date(`${today}T00:00:00.000Z`).getUTCDay() + 6) % 7;
  return { from: shiftDay(today, -weekday), to: today };
}

function rangeText({ from, to }: Range) {
  return from === to
    ? formatDate(from)
    : `${formatDate(from)} – ${formatDate(to)}`;
}

function sum(rows: OfficerStatsRow[], pick: (row: OfficerStatsRow) => number) {
  return rows.reduce((total, row) => total + pick(row), 0);
}

function Meter({ value, max }: { value: number; max: number }) {
  return (
    <div className="flex items-center justify-end gap-3">
      <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-slate-100 sm:block">
        <div
          className="h-full rounded-full bg-sky-500"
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

function Penalties({ count, amount }: { count: number; amount: number }) {
  return (
    <div className="text-right">
      <span
        className={`tabular-nums ${count ? 'font-semibold' : 'text-slate-300'}`}
      >
        {number(count)}
      </span>
      <div
        className={`mt-0.5 text-xs tabular-nums ${amount ? 'font-medium text-orange-600' : 'text-slate-300'}`}
      >
        {money(amount)}
      </div>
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
  const [range, setRange] = useState<Range>(() => thisWeek(today));
  const from = range.from <= range.to ? range.from : range.to;
  const to = range.from <= range.to ? range.to : range.from;
  const { data, error, loading, retry } = useResource(
    `overview-officers:${from}:${to}`,
    () => getOfficerStats({ from, to }),
  );
  const rows = [...(data?.officers ?? [])].sort(
    (left, right) =>
      right.inspected - left.inspected ||
      right.penalties - left.penalties ||
      left.name.localeCompare(right.name, 'vi'),
  );
  const maxInspected = Math.max(0, ...rows.map((row) => row.inspected));
  const maxPenalties = Math.max(0, ...rows.map((row) => row.penalties));
  const quick = presets(today);
  const active = quick.find(
    ({ range: preset }) => preset.from === from && preset.to === to,
  );

  return (
    <section className="border-border bg-card rounded-xl border shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 p-4 pb-3">
        <div>
          <h2 className="text-base font-semibold">Số liệu theo cán bộ</h2>
          <p className="text-muted-foreground mt-0.5 text-xs">
            {active ? `${active.label} · ` : ''}
            {rangeText({ from, to })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div
            aria-label="Chọn nhanh"
            className="inline-flex rounded-lg bg-slate-100 p-1"
          >
            {quick.map((preset) => (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active?.id === preset.id}
                onClick={() => setRange(preset.range)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                  active?.id === preset.id
                    ? 'text-foreground bg-white shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="inline-flex items-center gap-1.5 text-sm">
            <span className="text-muted-foreground text-xs">Từ</span>
            <input
              type="date"
              value={range.from}
              max={range.to}
              onChange={(event) =>
                event.target.value &&
                setRange({ ...range, from: event.target.value })
              }
              aria-label="Từ ngày"
              className={dateClass}
            />
            <span className="text-muted-foreground text-xs">đến</span>
            <input
              type="date"
              value={range.to}
              min={range.from}
              max="9999-12-31"
              onChange={(event) =>
                event.target.value &&
                setRange({ ...range, to: event.target.value })
              }
              aria-label="Đến ngày"
              className={dateClass}
            />
          </div>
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
                    Cơ sở đã kiểm tra
                  </span>
                </th>
                <th className="py-2.5 pr-4 text-right font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-orange-500" />
                    Cơ sở xử phạt
                  </span>
                  <span className="block text-[11px] font-normal text-slate-400">
                    Số cơ sở · Tổng tiền phạt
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
                      <Meter value={row.inspected} max={maxInspected} />
                    </td>
                    <td className="py-2.5 pr-4">
                      <div className="flex items-center justify-end gap-3">
                        <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-slate-100 sm:block">
                          <div
                            className="h-full rounded-full bg-orange-500"
                            style={{
                              width: `${maxPenalties ? (row.penalties / maxPenalties) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        <Penalties
                          count={row.penalties}
                          amount={row.penaltyAmount}
                        />
                      </div>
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
                    {number(sum(rows, (row) => row.inspected))}
                  </td>
                  <td className="py-2.5 pr-4">
                    <Penalties
                      count={sum(rows, (row) => row.penalties)}
                      amount={sum(rows, (row) => row.penaltyAmount)}
                    />
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}
      <p className="border-border text-muted-foreground border-t px-4 py-2.5 text-xs">
        Cơ sở hiện hành lấy theo đợt quản lý đang mở, không đổi theo ngày chọn.
        Cơ sở đã kiểm tra và xử phạt tính theo ngày báo cáo; khoảng ngày tối đa
        367 ngày.
      </p>
    </section>
  );
}
