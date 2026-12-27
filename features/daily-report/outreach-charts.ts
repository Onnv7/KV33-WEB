import { todayInVietnam } from '@/features/inspection/schedule-month';
import { defaultGrouping, timePoints } from './chart-datasets';
import { facetChart } from './facet-charts';
import { formatMetric } from './facets';
import {
  outreachFacilities,
  outreachMetrics,
  outreachSumMetric,
  outreachTotalLines,
  outreachVisits,
  primaryOutreachMetric,
  type OutreachMetric,
} from './outreach-breakdowns';
import type { ChartDataset, ChartGrouping } from './types/chart.types';
import type { Facet, FacetRow } from './types/facet.types';
import type { OutreachSummary, OutreachTotals } from './types/outreach.types';
import type { DateRange } from './types/report.types';

function trend(
  data: OutreachSummary,
  range: DateRange,
  today: string,
  metric: OutreachMetric,
  grouping: ChartGrouping,
): ChartDataset {
  const periods = timePoints(
    data.byDay,
    range,
    today,
    grouping,
    (row) => [
      row.rows,
      grouping === 'day' ? row.facilities : 0,
      ...data.sumColumns.map(({ id }) => row.sums[id] ?? 0),
    ],
    2 + data.sumColumns.length,
  );
  return {
    id: `outreach-trend-${String(metric.key)}`,
    title: `${metric.label} theo thời gian`,
    note: 'Tính theo ngày báo cáo tuyên truyền.',
    kinds: ['column', 'area'],
    grouping,
    money: metric.money,
    headline: `Tổng ${formatMetric(metric, data.totals)}`,
    series: [
      {
        id: String(metric.key),
        label: metric.label,
        color: metric.money ? '#0f8a5f' : '#257de0',
      },
    ],
    points: periods.map((point) => {
      const totals = {
        rows: point.values[0],
        facilities: point.values[1],
        sums: Object.fromEntries(
          data.sumColumns.map(({ id }, index) => [id, point.values[index + 2]]),
        ),
      };
      return {
        ...point,
        values: [metric.value(totals)],
        details: outreachTotalLines(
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

export function outreachDatasets(
  data: OutreachSummary,
  range: DateRange,
  facet: Facet,
  rows: FacetRow<OutreachTotals>[],
): ChartDataset[] {
  const today = todayInVietnam();
  const grouping = defaultGrouping(range.from, range.to, today);
  const primary = primaryOutreachMetric(data.sumColumns);
  const metrics = outreachMetrics(data.sumColumns);
  const facetMetrics = [
    primary,
    outreachFacilities,
    ...data.sumColumns
      .map(outreachSumMetric)
      .filter(({ key }) => key !== primary.key)
      .slice(0, 2),
  ];
  return [
    trend(data, range, today, outreachVisits, grouping),
    ...(primary.key === 'rows'
      ? []
      : [trend(data, range, today, primary, grouping)]),
    ...(rows.length === 0
      ? []
      : facetMetrics.map((metric) =>
          facetChart({
            facet,
            columnFacets: data.columnFacets,
            rows,
            totals: data.totals,
            metric,
            metrics,
            money: metric.money,
          }),
        )),
  ].filter((dataset) => dataset.points.length > 0);
}
