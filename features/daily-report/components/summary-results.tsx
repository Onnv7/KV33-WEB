import { useState } from 'react';
import {
  Building2,
  CalendarClock,
  ClipboardCheck,
  Hourglass,
  Lightbulb,
} from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import {
  facetRows,
  facetName,
  formatCount,
  formatMetric,
  type Headline,
  type Metric,
} from '../facets';
import type { useReportSummary } from '../hooks/use-report-summary';
import type { ChartPointSelect } from '../types/chart.types';
import { sumMetric } from '../sum-metrics';
import { compositionBars } from '../summary-charts';
import {
  insuranceLabels,
  officerCountKeys,
  officerCountLabels,
  summaryBreakdowns,
  totalLabels,
} from '../summary-labels';
import type {
  InspectionTotals,
  ReportSummary,
  ScheduleFilter,
  SummaryFilter,
} from '../types/report.types';
import { facilityStatusColumn } from '@/features/facility/facility-column-rules';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import { inspectionDatasets } from '../chart-datasets';
import { ChartGrid } from './chart-grid';
import { FacetBreakdown } from './facet-breakdown';
import {
  FacetHeadlines,
  facetHeadlineCards,
  type HeadlineCard,
} from './facet-headlines';
import { ReportSummaryDetail } from './report-summary-detail';
import { ScheduledSummaryDetail } from './scheduled-summary-detail';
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

const metrics: [Metric<InspectionTotals>, ...Metric<InspectionTotals>[]] = [
  { key: 'visits', label: 'Lượt kiểm tra', value: (row) => row.visits },
  { key: 'facilities', label: 'Cơ sở', value: (row) => row.facilities },
];

const headlines: Headline<InspectionTotals>[] = [
  { ...metrics[0], icon: ClipboardCheck, tone: 'bg-sky-50 text-sky-900' },
  {
    ...metrics[1],
    label: 'Cơ sở đã kiểm tra',
    icon: Building2,
    tone: 'bg-blue-50 text-blue-900',
  },
];

function scheduleCards(data: ReportSummary): HeadlineCard[] {
  const styles = {
    pending: { icon: Hourglass, tone: 'bg-red-50 text-red-900' },
    postponed: { icon: CalendarClock, tone: 'bg-violet-50 text-violet-900' },
  };
  return (['pending', 'postponed'] as const).map((key) => ({
    ...styles[key],
    id: key,
    label: totalLabels[key],
    value: formatCount(data[key]),
    lines: data.officers
      .filter((officer) => officer[key] > 0)
      .sort((a, b) => b[key] - a[key])
      .map((officer) => ({
        id: officer.officerId,
        name: officer.officerName,
        value: formatCount(officer[key]),
      })),
  }));
}

export function SummaryResults({
  data,
  summary,
}: {
  data: ReportSummary;
  summary: ReturnType<typeof useReportSummary<ReportSummary>>;
}) {
  const [view, setView] = useState<View>('chart');
  const [detail, setDetail] = useState<
    | { kind: 'report'; title: string; filters: SummaryFilter; empty?: boolean }
    | { kind: 'schedule'; title: string; filters: ScheduleFilter }
    | null
  >(null);
  const { facet, filters } = summary;
  const insurance = data.insurance;
  const reportLayout = useTableLayout('report');
  const insuranceColumn = data.columnFacets?.find(({ id }) =>
    reportLayout.data?.some(
      (column) =>
        column.id === id &&
        !column.hidden &&
        column.role === 'insurance' &&
        column.type === 'BOOLEAN',
    ),
  );
  const rows = facetRows(data, facet);
  const totals = {
    visits: data.visits,
    facilities: data.facets.ward.reduce((sum, row) => sum + row.facilities, 0),
    sums: data.sums,
  };

  const sumMetrics = data.sumColumns.map(sumMetric<InspectionTotals>);
  const summaryMetrics: [
    Metric<InspectionTotals>,
    ...Metric<InspectionTotals>[],
  ] = [...metrics, ...sumMetrics];
  const summaryHeadlines: Headline<InspectionTotals>[] = [
    ...headlines,
    ...sumMetrics.map((metric) => ({
      ...metric,
      icon: Lightbulb,
      tone: 'bg-emerald-50 text-emerald-900',
    })),
  ];

  function openDetail(title: string, patch: Partial<SummaryFilter>) {
    setDetail({ kind: 'report', title, filters: { ...filters, ...patch } });
  }

  function selectCard({ id, label }: HeadlineCard) {
    if (id === 'pending' || id === 'postponed') {
      setDetail({
        kind: 'schedule',
        title: label,
        filters: { ...filters, state: id },
      });
    } else if (id === 'insurance:bought' && insuranceColumn) {
      const facet = `column:${insuranceColumn.id}` as const;
      const selected = filters[facet];
      setDetail({
        kind: 'report',
        title: label,
        filters: { ...filters, [facet]: 'true' },
        empty: selected !== undefined && selected !== 'true',
      });
    } else {
      openDetail(label, {});
    }
  }

  const selectPoint: ChartPointSelect = (dataset, point) => {
    const patch = dataset.facet
      ? { [dataset.facet]: point.id }
      : { from: point.from, to: point.to };
    openDetail(`${dataset.title} · ${point.fullLabel}`, patch);
  };

  return (
    <div className="space-y-3">
      <FacetHeadlines
        cards={[
          ...facetHeadlineCards(summaryHeadlines, totals, rows, facet),
          ...(insurance
            ? Object.entries(insuranceLabels).map(([key, label]) => ({
                id: `insurance:${key}`,
                label,
                value: formatCount(insurance[key as keyof typeof insurance]),
                icon: ClipboardCheck,
                tone: 'bg-sky-50 text-sky-900',
                lines: [],
                passive: key === 'bought' && !insuranceColumn,
              }))
            : []),
          ...scheduleCards(data),
        ]}
        onSelect={selectCard}
      />
      <FacetBreakdown
        facet={facet}
        label={summary.dimensions.find(({ key }) => key === facet)?.label ?? ''}
        note={summary.dimensions.find(({ key }) => key === facet)?.note}
        rows={rows}
        totals={totals}
        metrics={summaryMetrics}
        activeId={filters[facet]}
        onOpen={(row) => openDetail(facetName(facet, row), { [facet]: row.id })}
        onFilter={summary.applyItem}
      />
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
          range={filters}
          datasets={inspectionDatasets(
            data,
            filters,
            todayInVietnam(),
            facet,
            rows,
            totals,
            summaryMetrics,
          )}
          onPointSelect={selectPoint}
        />
      ) : (
        <SummaryTables data={data} />
      )}
      {detail?.kind === 'report' && (
        <ReportSummaryDetail {...detail} onClose={() => setDetail(null)} />
      )}
      {detail?.kind === 'schedule' && (
        <ScheduledSummaryDetail {...detail} onClose={() => setDetail(null)} />
      )}
    </div>
  );
}

function SummaryTables({ data }: { data: ReportSummary }) {
  const facilityLayout = useTableLayout('facility');
  const statusColumnId = facilityStatusColumn(facilityLayout.data ?? [])?.id;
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
        {[...composition, ...summaryBreakdowns(data, statusColumnId)].map(
          ({ title, rows }) => (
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
          ),
        )}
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
                {data.sumColumns.map((column) => (
                  <th key={column.id} scope="col" className="text-right">
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...data.byDay].reverse().map((row) => {
                const { day, visits } = row;
                return (
                  <tr key={day}>
                    <td className="py-1.5">{`${day.slice(8, 10)}/${day.slice(5, 7)}/${day.slice(0, 4)}`}</td>
                    <td className="text-right tabular-nums">{visits}</td>
                    {data.sumColumns.map((column) => (
                      <td key={column.id} className="text-right tabular-nums">
                        {formatMetric(sumMetric(column), row)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {data.byDay.length === 0 && (
            <p className="text-muted-foreground py-2 text-sm">
              Chưa có số liệu theo ngày.
            </p>
          )}
        </div>
      </SummaryPanel>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <p>
          {totalLabels.pending}:{' '}
          <strong>{data.pending.toLocaleString('vi-VN')}</strong>
        </p>
        <p>
          {totalLabels.postponed}:{' '}
          <strong>{data.postponed.toLocaleString('vi-VN')}</strong>
        </p>
      </div>
      <h2 className="text-sm font-semibold">Kết quả theo cán bộ</h2>
      <div className="h-72">
        <DataTable
          tableId="daily-report-summary-officers"
          columns={[
            ...officerColumns,
            ...data.sumColumns.map((column) => {
              const metric =
                sumMetric<ReportSummary['officers'][number]>(column);
              return {
                id: String(metric.key),
                header: metric.label,
                cell: (row: ReportSummary['officers'][number]) =>
                  formatMetric(metric, row),
              };
            }),
          ]}
          data={data.officers}
          getRowId={(row) => row.officerId}
          emptyMessage="Chưa có số liệu theo cán bộ."
        />
      </div>
    </>
  );
}
