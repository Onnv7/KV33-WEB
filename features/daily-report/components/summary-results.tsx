import { useState } from 'react';
import {
  CalendarClock,
  ClipboardCheck,
  Clock,
  Hourglass,
  Lightbulb,
} from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import {
  breakdownBars,
  chartColors,
  compositionBars,
  officerBars,
  percent,
} from '../summary-charts';
import {
  officerCountKeys,
  officerCountLabels,
  summaryBreakdowns,
  totalLabels,
} from '../summary-labels';
import type { DateRange, ReportSummary } from '../types/report.types';
import { DailyChart } from './daily-chart';
import { primaryButton, secondaryButton } from './report-controls';
import {
  BarList,
  ChartLegend,
  CompositionChart,
  SummaryPanel,
} from './summary-chart';

const officerColumns: ColumnDef<ReportSummary['officers'][number]>[] = [
  { id: 'officer', header: 'Cán bộ', accessorKey: 'officerName' },
  ...officerCountKeys.map((key) => ({
    id: key,
    header: officerCountLabels[key],
    accessorKey: key,
  })),
];

const views = {
  day: 'Theo ngày',
  chart: 'Tỉ lệ',
  table: 'Bảng số liệu',
} as const;
type View = keyof typeof views;

function headlines(data: ReportSummary) {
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
      key: 'late',
      icon: Clock,
      tone: 'bg-amber-500/10 text-amber-800',
      note: `${percent(data.late, data.visits)}% lượt kiểm tra`,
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

export function SummaryResults({
  data,
  range,
}: {
  data: ReportSummary;
  range: DateRange;
}) {
  const [view, setView] = useState<View>('day');
  return (
    <div className="space-y-3">
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {headlines(data).map(({ key, icon: Icon, tone, note }) => (
          <div key={key} className={`rounded-xl p-3 ${tone}`}>
            <dt className="flex items-center gap-2 text-sm font-medium">
              <Icon size={18} aria-hidden />
              {totalLabels[key]}
            </dt>
            <dd className="text-foreground mt-1 text-2xl font-bold">
              {data[key]}
            </dd>
            <dd className="text-foreground/70 text-xs">{note}</dd>
          </div>
        ))}
      </dl>
      <div role="group" aria-label="Cách hiển thị" className="flex gap-2">
        {(Object.keys(views) as View[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={view === key}
            className={view === key ? primaryButton : secondaryButton}
            onClick={() => setView(key)}
          >
            {views[key]}
          </button>
        ))}
      </div>
      {view === 'day' ? (
        <DailyChart data={data} range={range} />
      ) : view === 'chart' ? (
        <SummaryCharts data={data} />
      ) : (
        <SummaryTables data={data} />
      )}
    </div>
  );
}

function SummaryCharts({ data }: { data: ReportSummary }) {
  if (data.visits === 0)
    return (
      <p className="border-border bg-card text-muted-foreground rounded-xl border p-8 text-center text-sm">
        Chưa có lượt kiểm tra nào trong khoảng ngày này để vẽ biểu đồ.
      </p>
    );
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <SummaryPanel title="Cơ cấu lượt kiểm tra">
        <CompositionChart bars={compositionBars(data)} />
      </SummaryPanel>
      <SummaryPanel title="Lượt kiểm tra theo cán bộ">
        <div className="mb-2">
          <ChartLegend
            parts={[
              { label: 'Đúng hạn', value: 0, color: chartColors.blue },
              { label: totalLabels.late, value: 0, color: chartColors.orange },
            ]}
          />
        </div>
        <BarList bars={officerBars(data)} />
      </SummaryPanel>
      {breakdownBars(data).map(({ title, bars }) => (
        <SummaryPanel key={title} title={title}>
          <BarList bars={bars} />
        </SummaryPanel>
      ))}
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
                <th scope="col" className="text-right">
                  Báo bù
                </th>
              </tr>
            </thead>
            <tbody>
              {[...data.byDay].reverse().map(({ day, visits, late }) => (
                <tr key={day}>
                  <td className="py-1.5">{`${day.slice(8, 10)}/${day.slice(5, 7)}/${day.slice(0, 4)}`}</td>
                  <td className="text-right tabular-nums">{visits}</td>
                  <td className="text-right tabular-nums">{late}</td>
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
