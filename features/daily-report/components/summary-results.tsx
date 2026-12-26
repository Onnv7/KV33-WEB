import { useState } from 'react';
import {
  CalendarClock,
  ClipboardCheck,
  Hourglass,
  Lightbulb,
} from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { groupLabels, penaltyNumber } from '../penalty-breakdowns';
import { compositionBars } from '../summary-charts';
import {
  officerCountKeys,
  officerCountLabels,
  summaryBreakdowns,
  totalLabels,
} from '../summary-labels';
import type { DateRange, ReportSummary } from '../types/report.types';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import { inspectionDatasets } from '../chart-datasets';
import { ChartGrid } from './chart-grid';
import { SummaryPanel } from './summary-chart';

const officerColumns: ColumnDef<ReportSummary['officers'][number]>[] = [
  { id: 'officer', header: 'Cán bộ', accessorKey: 'officerName' },
  ...officerCountKeys
    .filter((key) => key !== 'late')
    .map((key) => ({
      id: key,
      header: officerCountLabels[key],
      accessorKey: key,
    })),
];

const views = {
  chart: 'Biểu đồ',
  table: 'Bảng số liệu',
} as const;
type View = keyof typeof views;

function headlines() {
  return [
    {
      key: 'visits',
      icon: ClipboardCheck,
      tone: 'bg-sky-500/10 text-sky-800',
      note: 'Tất cả loại kiểm tra',
    },
    {
      key: 'pending',
      icon: Hourglass,
      tone: 'bg-red-500/10 text-red-800',
      note: 'Lịch tới hạn chưa có kết quả',
    },
    {
      key: 'postponed',
      icon: CalendarClock,
      tone: 'bg-violet-500/10 text-violet-800',
      note: 'Tính theo ngày đăng ký',
    },
    {
      key: 'guidelines',
      icon: Lightbulb,
      tone: 'bg-emerald-500/10 text-emerald-800',
      note: 'Đã đưa ra cho cơ sở',
    },
  ] as const;
}

function headlineBreakdown(
  data: ReportSummary,
  key: ReturnType<typeof headlines>[number]['key'],
) {
  if (key === 'visits') {
    const ungrouped = data.visits - data.group1 - data.group2;
    return [
      { id: '1', label: groupLabels['1'], value: data.group1 },
      { id: '2', label: groupLabels['2'], value: data.group2 },
      ...(ungrouped > 0
        ? [{ id: 'none', label: groupLabels.none, value: ungrouped }]
        : []),
    ];
  }

  const ranked = data.officers
    .filter((row) => row[key] > 0)
    .sort((left, right) => right[key] - left[key]);
  const top = ranked.slice(0, 3).map((row) => ({
    id: row.officerId,
    label: row.officerName,
    value: row[key],
  }));
  const rest = ranked.slice(3).reduce((total, row) => total + row[key], 0);
  return rest > 0
    ? [...top, { id: 'other', label: 'Cán bộ khác', value: rest }]
    : top;
}

export function SummaryResults({
  data,
  range,
}: {
  data: ReportSummary;
  range: DateRange;
}) {
  const [view, setView] = useState<View>('chart');
  return (
    <div className="space-y-3">
      <dl className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 md:grid-cols-4">
        {headlines().map(({ key, icon: Icon, tone, note }) => (
          <div key={key} className={`rounded-xl p-3 ${tone}`}>
            <dt className="flex items-center gap-2 text-sm font-medium">
              <Icon size={18} className="shrink-0" aria-hidden />
              {totalLabels[key]}
            </dt>
            <dd className="text-foreground mt-1 text-2xl font-bold">
              {penaltyNumber(data[key])}
            </dd>
            <dd className="text-foreground/70 text-xs">{note}</dd>
            <dd className="mt-2 text-xs">
              <ul className="space-y-1 [&:not(:empty)]:border-t [&:not(:empty)]:border-current/20 [&:not(:empty)]:pt-2">
                {headlineBreakdown(data, key).map(({ id, label, value }) => (
                  <li key={id} className="flex justify-between gap-2">
                    <span className="min-w-0 wrap-anywhere">{label}</span>
                    <span className="font-semibold tabular-nums">
                      {penaltyNumber(value)}
                    </span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
      <div
        role="group"
        aria-label="Cách hiển thị"
        className="bg-muted inline-flex gap-1 rounded-xl p-1"
      >
        {(Object.keys(views) as View[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={view === key}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${view === key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            onClick={() => setView(key)}
          >
            {views[key]}
          </button>
        ))}
      </div>
      {view === 'chart' ? (
        <ChartGrid
          range={range}
          datasets={inspectionDatasets(data, range, todayInVietnam())}
        />
      ) : (
        <SummaryTables data={data} />
      )}
    </div>
  );
}

function SummaryTables({ data }: { data: ReportSummary }) {
  const composition = compositionBars(data).map(({ label, parts }) => ({
    title: label,
    rows: parts.map((part) => ({
      id: part.label,
      label: part.label,
      value: part.value,
      tone: undefined,
    })),
  }));
  return (
    <>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {[...composition, ...summaryBreakdowns(data)].map(({ title, rows }) => (
          <SummaryPanel key={title} title={title}>
            <table className="w-full text-sm">
              <tbody>
                {rows.map(({ id, label, value, tone }) => (
                  <tr key={id} className="border-border border-t">
                    <th
                      scope="row"
                      className="py-1.5 pr-3 text-left font-normal wrap-anywhere"
                    >
                      {tone ? <Badge tone={tone}>{label}</Badge> : label}
                    </th>
                    <td className="py-1.5 text-right font-medium tabular-nums">
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </SummaryPanel>
        ))}
      </div>
      <SummaryPanel title="Theo ngày báo cáo">
        <div className="max-h-72 overflow-y-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th scope="col">Ngày</th>
                <th scope="col" className="text-right">
                  Lượt kiểm tra
                </th>
              </tr>
            </thead>
            <tbody>
              {[...data.byDay].reverse().map(({ day, visits }) => (
                <tr key={day}>
                  <td className="py-1.5">{`${day.slice(8, 10)}/${day.slice(5, 7)}/${day.slice(0, 4)}`}</td>
                  <td className="text-right tabular-nums">{visits}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.byDay.length === 0 && (
            <p className="text-muted-foreground py-2 text-sm">
              Chưa có số liệu theo ngày.
            </p>
          )}
        </div>
      </SummaryPanel>
      <h2 className="text-sm font-semibold">Kết quả theo cán bộ</h2>
      <div className="h-72">
        <DataTable
          tableId="daily-report-summary-officers"
          columns={officerColumns}
          data={data.officers}
          getRowId={(row) => row.officerId}
          emptyMessage="Chưa có số liệu theo cán bộ."
        />
      </div>
    </>
  );
}
