import { todayInVietnam } from '@/features/inspection/schedule-month';
import { ownerTypeMap } from '@/shared/constants/enum.constant';
import { defaultGrouping, timePoints } from './chart-datasets';
import { fineText } from './penalty-values';
import type {
  ChartDataset,
  ChartGrouping,
  ChartPoint,
} from './types/chart.types';
import type { PenaltySummary, PenaltyTotals } from './types/penalty.types';
import type { DateRange } from './types/report.types';

const penaltyColor = '#257de0';
const fineColor = '#0f8a5f';

const fineOf = (row: PenaltyTotals) => Math.round(row.fineMillions * 1_000_000);

function trend(
  data: PenaltySummary,
  range: DateRange,
  money: boolean,
  grouping: ChartGrouping,
): ChartDataset {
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
    points: timePoints(
      data.byDay,
      range,
      todayInVietnam(),
      grouping,
      (row) => [money ? fineOf(row) : row.penalties],
      1,
    ),
    regroup: (next) => trend(data, range, money, next),
  };
}

export function penaltyDatasets(
  data: PenaltySummary,
  range: DateRange,
): ChartDataset[] {
  const grouping = defaultGrouping(range.from, range.to, todayInVietnam());
  const officerPoints = (value: (row: PenaltyTotals) => number): ChartPoint[] =>
    data.officers.map((row) => ({
      id: row.officerId,
      label: row.officerName,
      fullLabel: row.officerName,
      values: [value(row)],
    }));
  return [
    trend(data, range, false, grouping),
    trend(data, range, true, grouping),
    {
      id: 'fine-officers',
      title: 'Tiền phạt theo cán bộ',
      kinds: ['bar', 'column'],
      money: true,
      headline: data.officers.length
        ? `${data.officers.length} cán bộ`
        : undefined,
      series: [{ id: 'total', label: 'Tiền phạt (đồng)', color: fineColor }],
      points: officerPoints(fineOf),
    },
    {
      id: 'violation-officers',
      title: 'Hành vi VPHC theo cán bộ',
      kinds: ['bar', 'column'],
      series: [{ id: 'total', label: 'Hành vi VPHC', color: penaltyColor }],
      points: officerPoints((row) => row.violationCount),
    },
    {
      id: 'penalty-owners',
      title: 'Xử phạt theo tổ chức/cá nhân',
      kinds: ['donut', 'bar', 'column'],
      series: [{ id: 'total', label: 'Lượt xử phạt', color: penaltyColor }],
      points: data.byOwnerType.map((row) => {
        const label = row.ownerType
          ? ownerTypeMap[row.ownerType]
          : 'Chưa rõ loại';
        return {
          id: row.ownerType ?? 'none',
          label,
          fullLabel: label,
          values: [row.penalties],
          color:
            row.ownerType === 'ORGANIZATION'
              ? penaltyColor
              : row.ownerType
                ? '#e8772e'
                : '#94a3b8',
        };
      }),
    },
  ];
}
