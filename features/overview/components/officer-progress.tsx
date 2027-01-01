'use client';

import { useState } from 'react';
import { Modal } from '@/shared/ui/modal';
import type { OverviewOfficerRow } from '../types/overview.types';

const medals = ['bg-amber-400', 'bg-slate-400', 'bg-orange-400'];

function progressOf(officer: OverviewOfficerRow) {
  const due = officer.dueToday;
  return {
    due,
    reported: officer.reportedToday,
    rate: due ? officer.reportedToday / due : 0,
  };
}

function ranked(officers: OverviewOfficerRow[]) {
  return officers
    .filter((officer) => officer.dueToday + officer.overdue > 0)
    .sort((left, right) => {
      const a = progressOf(left);
      const b = progressOf(right);
      return (
        b.rate - a.rate ||
        b.reported - a.reported ||
        left.overdue - right.overdue ||
        left.name.localeCompare(right.name, 'vi')
      );
    });
}

function Legend() {
  return (
    <ul className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs">
      <li className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
        Đã báo cáo
      </li>
      <li className="flex items-center gap-1.5">
        <span className="bg-muted h-2.5 w-2.5 rounded-sm border" />
        Chưa báo cáo
      </li>
      <li className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />
        Quá hạn (lịch cũ chưa báo cáo)
      </li>
    </ul>
  );
}

function OfficerLine({
  officer,
  rank,
}: {
  officer: OverviewOfficerRow;
  rank: number;
}) {
  const { due, reported, rate } = progressOf(officer);
  return (
    <li className="flex items-center gap-3 py-2">
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
          rank <= 3
            ? `${medals[rank - 1]} text-white`
            : 'bg-muted text-muted-foreground'
        }`}
      >
        {rank}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2 text-sm">
          <span className="truncate font-medium">{officer.name}</span>
          <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
            {due
              ? `${reported.toLocaleString('vi-VN')}/${due.toLocaleString('vi-VN')} lịch · ${Math.round(rate * 100)}%`
              : 'Không có lịch hôm nay'}
          </span>
        </div>
        <div className="bg-muted mt-1 h-2 overflow-hidden rounded-full">
          <div
            className="h-full rounded-full bg-emerald-500"
            style={{ width: `${rate * 100}%` }}
          />
        </div>
      </div>
      {officer.overdue > 0 ? (
        <span className="shrink-0 rounded-md bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">
          {officer.overdue.toLocaleString('vi-VN')} quá hạn
        </span>
      ) : (
        <span className="w-16 shrink-0" />
      )}
    </li>
  );
}

export function OfficerProgress({
  officers,
}: {
  officers: OverviewOfficerRow[];
}) {
  const [open, setOpen] = useState(false);
  const rows = ranked(officers);
  return (
    <article className="border-border bg-card flex min-w-0 flex-col rounded-xl border p-3 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Tiến độ báo cáo hôm nay</h3>
          <p className="text-muted-foreground text-xs">
            Xếp theo tỉ lệ lịch hôm nay đã báo cáo
          </p>
        </div>
        {rows.length > 3 && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="text-primary shrink-0 text-xs font-medium hover:underline"
          >
            Xem tất cả ({rows.length})
          </button>
        )}
      </div>
      <div className="mt-2">
        <Legend />
      </div>
      {rows.length ? (
        <ol className="divide-border mt-1 divide-y">
          {rows.slice(0, 3).map((officer, index) => (
            <OfficerLine
              key={officer.accountId}
              officer={officer}
              rank={index + 1}
            />
          ))}
        </ol>
      ) : (
        <div className="text-muted-foreground mt-2 flex flex-1 items-center justify-center rounded-lg border border-dashed py-10 text-sm">
          Hôm nay không có lịch kiểm tra
        </div>
      )}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Tiến độ báo cáo hôm nay theo cán bộ"
        maxWidth="max-w-2xl"
        fitContent
      >
        <div className="space-y-2">
          <Legend />
          <ol className="divide-border divide-y">
            {rows.map((officer, index) => (
              <OfficerLine
                key={officer.accountId}
                officer={officer}
                rank={index + 1}
              />
            ))}
          </ol>
        </div>
      </Modal>
    </article>
  );
}
