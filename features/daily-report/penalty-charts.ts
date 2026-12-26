import { todayInVietnam } from '@/features/inspection/schedule-month';
import { defaultGrouping, timePoints } from './chart-datasets';
import { facetChart } from './facet-charts';
import {
  penaltyHeadlines,
  penaltyMetrics,
  penaltyTotalLines,
} from './penalty-breakdowns';
import { fineText } from './penalty-values';
import type { ChartDataset, ChartGrouping } from './types/chart.types';
import type { Facet, FacetRow } from './types/facet.types';
import type { PenaltySummary, PenaltyTotals } from './types/penalty.types';
import type { DateRange } from './types/report.types';

const penaltyColor = '#257de0';
const fineColor = '#0f8a5f';
const fineOf = (row: PenaltyTotals) => Math.round(row.fineMillions * 1_000_000);

function trend(
  data: PenaltySummary,
  range: DateRange,
  today: string,
  money: boolean,
  grouping: ChartGrouping,
): ChartDataset {
  const periods = timePoints(
    data.byDay,
    range,
    today,
    grouping,
    (row) => [
      row.penalties,
      row.shortcomingCount,
      row.violationCount,
      fineOf(row),
      grouping === 'day' ? row.facilities : 0,
    ],
    5,
  );

  return {
    id: money ? 'fine-trend' : 'penalty-trend',
    title: money ? 'Tiền phạt theo thời gian' : 'Xử phạt theo thời gian',
    note: 'Tính theo ngày báo cáo xử phạt.',
    kinds: ['column', 'area'],
    grouping,
    money,
    headline: money
      ? `Tổng ${fineText(data.fineMillions)}`
      : `${data.penalties.toLocaleString('vi-VN')} lượt xử phạt`,
    series: [
      {
        id: 'total',
        label: money ? 'Tiền phạt (đồng)' : 'Lượt xử phạt',
        color: money ? fineColor : penaltyColor,
      },
    ],
    points: periods.map((point) => {
      const [penalties, shortcomingCount, violationCount, fine, facilities] =
        point.values;
      return {
        ...point,
        values: [money ? fine : penalties],
        details: penaltyTotalLines({
          penalties,
          shortcomingCount,
          violationCount,
          fineMillions: fine / 1_000_000,
          facilities: grouping === 'day' ? facilities : undefined,
        }),
      };
    }),
    regroup: (next) => trend(data, range, today, money, next),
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
  return [
    trend(data, range, today, false, grouping),
    trend(data, range, today, true, grouping),
    ...[3, 0, 2, 1].map((index) => {
      const metric = penaltyHeadlines[index];
      return facetChart({
        facet,
        columnFacets: data.columnFacets,
        rows,
        totals: data,
        metric,
        metrics: penaltyMetrics,
        money: metric.key === 'fineMillions',
      });
    }),
  ];
}
