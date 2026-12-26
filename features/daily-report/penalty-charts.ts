import { todayInVietnam } from '@/features/inspection/schedule-month';
import { defaultGrouping, timePoints } from './chart-datasets';
import {
  penaltyTotalLines,
  type PenaltyBreakdowns,
  type PenaltyDimension,
} from './penalty-breakdowns';
import { fineText } from './penalty-values';
import type {
  ChartDataset,
  ChartGrouping,
  ChartPoint,
} from './types/chart.types';
import type {
  PenaltyFilter,
  PenaltySummary,
  PenaltyTotals,
} from './types/penalty.types';
import type { DateRange } from './types/report.types';

const penaltyColor = '#257de0';
const fineColor = '#0f8a5f';
const pointColors = [penaltyColor, '#c45d24', '#64748b'];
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

type CategoryChart = Pick<
  ChartDataset,
  'id' | 'title' | 'kinds' | 'money' | 'unit'
> & {
  dimension: PenaltyDimension;
  metric: keyof PenaltyTotals;
  label: string;
};

const categoryCharts: CategoryChart[] = [
  {
    id: 'fine-groups',
    title: 'Tiền phạt theo nhóm cơ sở',
    dimension: 'group',
    metric: 'fineMillions',
    kinds: ['bar', 'donut'],
    money: true,
    unit: 'đồng',
    label: 'Tiền phạt (đồng)',
  },
  {
    id: 'facility-groups',
    title: 'Cơ sở bị xử phạt theo nhóm',
    dimension: 'group',
    metric: 'facilities',
    kinds: ['donut', 'bar'],
    unit: 'cơ sở',
    label: 'Cơ sở',
  },
  {
    id: 'fine-types',
    title: 'Tiền phạt theo loại kiểm tra',
    dimension: 'typeId',
    metric: 'fineMillions',
    kinds: ['bar', 'column'],
    money: true,
    label: 'Tiền phạt (đồng)',
  },
  {
    id: 'fine-officers',
    title: 'Tiền phạt theo cán bộ',
    dimension: 'officerId',
    metric: 'fineMillions',
    kinds: ['bar', 'column'],
    money: true,
    label: 'Tiền phạt (đồng)',
  },
  {
    id: 'violation-officers',
    title: 'Hành vi VPHC theo cán bộ',
    dimension: 'officerId',
    metric: 'violationCount',
    kinds: ['bar', 'column'],
    label: 'Hành vi VPHC',
  },
  {
    id: 'penalty-owners',
    title: 'Xử phạt theo tổ chức/cá nhân',
    dimension: 'ownerType',
    metric: 'penalties',
    kinds: ['donut', 'bar', 'column'],
    label: 'Lượt xử phạt',
  },
];

export function penaltyDatasets(
  data: PenaltySummary,
  range: DateRange,
  breakdowns: PenaltyBreakdowns,
): ChartDataset[] {
  const today = todayInVietnam();
  const grouping = defaultGrouping(range.from, range.to, today);
  return [
    trend(data, range, today, false, grouping),
    trend(data, range, today, true, grouping),
    ...categoryCharts.map(({ dimension, metric, label, ...chart }) => {
      const rows = breakdowns[dimension];
      return {
        ...chart,
        headline:
          dimension === 'officerId' && rows.length
            ? `${rows.length} cán bộ`
            : undefined,
        series: [
          { id: 'total', label, color: chart.money ? fineColor : penaltyColor },
        ],
        points: rows.map(({ id, name, totals }, index) => ({
          id,
          label: name,
          fullLabel: name,
          values: [chart.money ? fineOf(totals) : totals[metric]],
          color: chart.kinds.includes('donut')
            ? pointColors[index % pointColors.length]
            : undefined,
          details: penaltyTotalLines(totals),
        })),
      };
    }),
  ];
}

export function penaltyPointFilter(
  dataset: ChartDataset,
  point: ChartPoint,
  breakdowns: PenaltyBreakdowns,
): Partial<PenaltyFilter> {
  if (point.from && point.to) return { from: point.from, to: point.to };
  const chart = categoryCharts.find(({ id }) => id === dataset.id);
  return chart
    ? (breakdowns[chart.dimension].find(({ id }) => id === point.id)?.filter ??
        {})
    : {};
}
