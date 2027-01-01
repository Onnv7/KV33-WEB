import { chartColors } from '@/features/daily-report/summary-charts';
import type {
  ChartDataset,
  ChartPoint,
  ChartSeries,
} from '@/features/daily-report/types/chart.types';
import type {
  OverviewOfficerRow,
  OverviewProgress,
  TrendPoint,
} from './types/overview.types';

const dayMilliseconds = 86_400_000;
const trendDays = 30;

function dateLabel(day: string) {
  return `${day.slice(8, 10)}/${day.slice(5, 7)}`;
}

function fullDateLabel(day: string) {
  return `${dateLabel(day)}/${day.slice(0, 4)}`;
}

function shiftDay(day: string, offset: number) {
  return new Date(Date.parse(`${day}T00:00:00.000Z`) + offset * dayMilliseconds)
    .toISOString()
    .slice(0, 10);
}

export function progressChart(progress: OverviewProgress): ChartDataset {
  const slices = [
    {
      id: 'reported',
      label: 'Đã báo cáo',
      value: progress.reported,
      color: chartColors.blue,
    },
    {
      id: 'pending',
      label: 'Chưa báo cáo',
      value: progress.pending,
      color: chartColors.rest,
    },
    {
      id: 'overdue',
      label: 'Quá hạn',
      value: progress.overdue,
      color: chartColors.orange,
    },
  ];
  return {
    id: 'overview-progress',
    title: 'Tiến độ hôm nay',
    kinds: ['donut'],
    series: [{ id: 'schedules', label: 'Số lịch', color: chartColors.blue }],
    points: slices.map(({ id, label, value, color }) => ({
      id,
      label,
      fullLabel: label,
      values: [value],
      color,
    })),
    shareTotal: slices.reduce((sum, { value }) => sum + value, 0),
    unit: 'lịch',
  };
}

const officerSeries: ChartSeries[] = [
  { id: 'reported', label: 'Đã báo cáo', color: chartColors.blue },
  { id: 'remaining', label: 'Còn lại', color: chartColors.rest },
  { id: 'overdue', label: 'Quá hạn', color: chartColors.orange },
];

export function officerProgressChart(
  officers: OverviewOfficerRow[],
): ChartDataset {
  return {
    id: 'overview-officer-progress',
    title: 'Tiến độ hôm nay theo cán bộ',
    kinds: ['bar'],
    series: officerSeries,
    points: officers
      .filter((officer) => officer.dueToday + officer.overdue > 0)
      .map((officer) => ({
        id: officer.accountId,
        label: officer.name,
        fullLabel: officer.name,
        values: [
          officer.reportedToday,
          Math.max(0, officer.dueToday - officer.reportedToday),
          officer.overdue,
        ],
      })),
    unit: 'lịch',
  };
}

export function trendChart(trend: TrendPoint[], today: string): ChartDataset {
  const reportedByDay = new Map(
    trend.map(({ day, reported }) => [day, reported]),
  );
  const points: ChartPoint[] = Array.from({ length: trendDays }, (_, index) => {
    const day = shiftDay(today, index - trendDays + 1);
    return {
      id: day,
      label: dateLabel(day),
      fullLabel: fullDateLabel(day),
      values: [reportedByDay.get(day) ?? 0],
      from: day,
      to: day,
    };
  });
  return {
    id: 'overview-trend',
    title: 'Kiểm tra 30 ngày qua',
    kinds: ['column'],
    series: [
      { id: 'reported', label: 'Lượt kiểm tra', color: chartColors.blue },
    ],
    points,
    unit: 'lượt',
  };
}

export function hasChartData(dataset: ChartDataset) {
  return dataset.points.some((point) =>
    point.values.some((value) => value > 0),
  );
}
