import { todayInVietnam } from '@/features/inspection/schedule-month';
import { defaultGrouping, timePoints } from './chart-datasets';
import { facetChart } from './facet-charts';
import { formatMetric } from './facets';
import {
  penaltyFacilities,
  penaltyMetrics,
  penaltySumMetric,
  penaltyTotalLines,
  penaltyVisits,
  primaryPenaltyMetric,
  type PenaltyMetric,
} from './penalty-breakdowns';
import type { ChartDataset, ChartGrouping } from './types/chart.types';
import type { Facet, FacetRow } from './types/facet.types';
import type { PenaltySummary, PenaltyTotals } from './types/penalty.types';
import type { DateRange } from './types/report.types';

function trend(
  data: PenaltySummary,
  range: DateRange,
  today: string,
  metric: PenaltyMetric,
  grouping: ChartGrouping,
): ChartDataset {
  const periods = timePoints(
    data.byDay,
    range,
    today,
    grouping,
    (row) => [
      row.penalties,
      grouping === 'day' ? row.facilities : 0,
      ...data.sumColumns.map(({ id }) => row.sums[id] ?? 0),
    ],
    2 + data.sumColumns.length,
  );
  return {
    id: `penalty-trend-${String(metric.key)}`,
    title: `${metric.label} theo thời gian`,
    note: 'Tính theo ngày báo cáo xử phạt.',
    kinds: ['column', 'area'],
    grouping,
    money: metric.money,
    headline: `Tổng ${formatMetric(metric, data)}`,
    series: [
      {
        id: String(metric.key),
        label: metric.label,
        color: metric.money ? '#0f8a5f' : '#257de0',
      },
    ],
    points: periods.map((point) => {
      const totals = {
        penalties: point.values[0],
        facilities: point.values[1],
        sums: Object.fromEntries(
          data.sumColumns.map(({ id }, index) => [id, point.values[index + 2]]),
        ),
      };
      return {
        ...point,
        values: [metric.value(totals)],
        details: penaltyTotalLines(
          {
            ...totals,
            facilities: grouping === 'day' ? totals.facilities : undefined,
          },
          data.sumColumns,
        ),
      };
    }),
    regroup: (next) => trend(data, range, today, metric, next),
  };
}

export function penaltyDatasets(
  data: PenaltySummary,
  range: DateRange,
  facet: Facet,
  rows: FacetRow<PenaltyTotals>[],
): ChartDataset[] {
  const today = todayInVietnam();
  const grouping = defaultGrouping(range.from, range.to, today);
  const primary = primaryPenaltyMetric(data.sumColumns);
  const metrics = penaltyMetrics(data.sumColumns);
  const facetMetrics = [
    primary,
    penaltyFacilities,
    ...data.sumColumns
      .map(penaltySumMetric)
      .filter(({ key }) => key !== primary.key)
      .slice(0, 2),
  ];
  return [
    trend(data, range, today, penaltyVisits, grouping),
    ...(primary.key === 'penalties'
      ? []
      : [trend(data, range, today, primary, grouping)]),
    ...(rows.length === 0
      ? []
      : facetMetrics.map((metric) =>
          facetChart({
            facet,
            columnFacets: data.columnFacets,
            rows,
            totals: data,
            metric,
            metrics,
            money: metric.money,
          }),
        )),
  ].filter((dataset) => dataset.points.length > 0);
}
