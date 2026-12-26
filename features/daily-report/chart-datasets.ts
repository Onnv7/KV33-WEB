import { chartColors } from './summary-charts';
import type { DateRange, ReportSummary } from './types/report.types';
import type {
  ChartDataset,
  ChartGrouping,
  ChartPoint,
  ChartSeries,
  ChartSort,
} from './types/chart.types';

const dayMilliseconds = 86_400_000;
const pointColors: string[] = [
  '#257de0',
  '#f47230',
  '#00b894',
  '#f2a600',
  '#ee7fac',
  '#6a4ce2',
] as const;
const fallbackColor = '#94a3b8';

const visitSeries: ChartSeries[] = [
  { id: 'on-time', label: 'Đúng hạn', color: chartColors.blue },
  { id: 'late', label: 'Báo bù', color: chartColors.orange },
];

const totalSeries: ChartSeries[] = [
  { id: 'visits', label: 'Lượt kiểm tra', color: chartColors.blue },
];

function utcTime(day: string) {
  return Date.parse(`${day}T00:00:00.000Z`);
}

function dateString(time: number) {
  return new Date(time).toISOString().slice(0, 10);
}

function dateLabel(day: string) {
  return `${day.slice(8, 10)}/${day.slice(5, 7)}`;
}

function fullDateLabel(day: string) {
  return `${day.slice(8, 10)}/${day.slice(5, 7)}/${day.slice(0, 4)}`;
}

function rangeEnd(range: DateRange, today: string) {
  return range.to < today ? range.to : today;
}

export function defaultGrouping(
  from: string,
  to: string,
  today: string,
): ChartGrouping {
  const end = to < today ? to : today;
  const dayCount =
    Math.floor((utcTime(end) - utcTime(from)) / dayMilliseconds) + 1;
  return dayCount <= 62 ? 'day' : 'month';
}

function periodEnd(time: number, grouping: ChartGrouping) {
  const day = new Date(time);
  if (grouping === 'day') return time;
  if (grouping === 'week')
    return time + ((7 - day.getUTCDay()) % 7) * dayMilliseconds;
  return Date.UTC(day.getUTCFullYear(), day.getUTCMonth() + 1, 0);
}

function periodLabels(first: string, last: string, grouping: ChartGrouping) {
  if (grouping === 'day')
    return { label: dateLabel(first), fullLabel: fullDateLabel(first) };
  if (grouping === 'week')
    return {
      label: dateLabel(first),
      fullLabel: `${dateLabel(first)} - ${fullDateLabel(last)}`,
    };
  const label = `${first.slice(5, 7)}/${first.slice(0, 4)}`;
  return { label, fullLabel: `Tháng ${label}` };
}

export function timePoints<T extends { day: string }>(
  rows: T[],
  range: DateRange,
  today: string,
  grouping: ChartGrouping,
  valuesOf: (row: T) => number[],
  seriesCount: number,
): ChartPoint[] {
  const source = new Map(rows.map((row) => [row.day, valuesOf(row)]));
  const endTime = utcTime(rangeEnd(range, today));
  const points: ChartPoint[] = [];
  let time = utcTime(range.from);
  while (time <= endTime) {
    const lastTime = Math.min(periodEnd(time, grouping), endTime);
    const first = dateString(time);
    const values = Array<number>(seriesCount).fill(0);
    for (; time <= lastTime; time += dayMilliseconds)
      source
        .get(dateString(time))
        ?.forEach((value, index) => (values[index] += value));
    const last = dateString(lastTime);
    points.push({
      id: first,
      from: first,
      to: last,
      ...periodLabels(first, last, grouping),
      values,
    });
  }
  return points;
}

function trendDataset(
  data: ReportSummary,
  range: DateRange,
  today: string,
  grouping: ChartGrouping,
): ChartDataset {
  const activeDays = data.byDay.filter((day) => day.visits > 0).length;
  const average = activeDays ? data.visits / activeDays : 0;
  return {
    id: 'trend',
    headline: `${data.visits.toLocaleString('vi-VN')} lượt · ${average.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} lượt/ngày có kiểm tra`,
    title: 'Lượt kiểm tra theo thời gian',
    note: 'Chỉ tính lịch đã có báo cáo; lịch dời hoặc chưa báo cáo không tính là đã kiểm tra.',
    kinds: ['column', 'area'],
    grouping,
    series: visitSeries,
    points: timePoints(
      data.byDay,
      range,
      today,
      grouping,
      ({ visits, late }) => [visits - late, late],
      visitSeries.length,
    ),
    regroup: (next) => trendDataset(data, range, today, next),
  };
}

function pointsFromRows(
  rows: { id: string; name: string; visits: number }[],
  withColors = false,
): ChartPoint[] {
  const retainedRows =
    withColors && rows.length > pointColors.length ? rows.slice(0, 5) : rows;
  const points = retainedRows.map(({ id, name, visits }, index) => ({
    id,
    label: name,
    fullLabel: name,
    values: [visits],
    ...(withColors ? { color: pointColors[index] } : {}),
  }));

  if (withColors && rows.length > pointColors.length) {
    const folded = rows.slice(5);
    points.push({
      id: 'other',
      label: 'Khác',
      fullLabel: 'Khác',
      values: [folded.reduce((total, row) => total + row.visits, 0)],
      color: fallbackColor,
    });
  }

  return points;
}

function totalDataset(
  id: string,
  title: string,
  kinds: ChartDataset['kinds'],
  points: ChartPoint[],
  note?: string,
): ChartDataset {
  return {
    id,
    title,
    ...(note ? { note } : {}),
    kinds,
    series: totalSeries,
    points,
  };
}

const statusLabels: Record<string, string> = {
  ACTIVE: 'Đang hoạt động',
  TEMPORARILY_SUSPENDED: 'Tạm ngừng hoạt động',
  INACTIVE: 'Ngừng hoạt động',
  DISSOLVED: 'Giải thể',
};

const statusColors: Record<string, string> = {
  ACTIVE: '#00b894',
  TEMPORARILY_SUSPENDED: '#f2a600',
  INACTIVE: '#ec4647',
  DISSOLVED: '#64748b',
};

export function inspectionDatasets(
  data: ReportSummary,
  range: DateRange,
  today: string,
) {
  const grouping = defaultGrouping(range.from, range.to, today);
  return [
    trendDataset(data, range, today, grouping),
    ...categoryDatasets(data),
  ];
}

function categoryDatasets(data: ReportSummary): ChartDataset[] {
  const officerPoints = data.officers.map(
    ({ officerId, officerName, visits, late }) => ({
      id: officerId,
      label: officerName,
      fullLabel: officerName,
      values: [visits - late, late],
    }),
  );
  const groupPoints: ChartPoint[] = [
    {
      id: 'group1',
      label: 'Nhóm I',
      fullLabel: 'Nhóm I',
      values: [data.group1],
      color: pointColors[0],
    },
    {
      id: 'group2',
      label: 'Nhóm II',
      fullLabel: 'Nhóm II',
      values: [data.group2],
      color: pointColors[1],
    },
  ];
  const ungrouped = data.visits - data.group1 - data.group2;
  if (ungrouped > 0) {
    groupPoints.push({
      id: 'ungrouped',
      label: 'Không thuộc nhóm',
      fullLabel: 'Không thuộc nhóm',
      values: [ungrouped],
      color: pointColors[2],
    });
  }

  const insurancePoints: ChartPoint[] = [
    {
      id: 'bought',
      label: 'Đã mua',
      fullLabel: 'Đã mua',
      values: [data.insuranceBought],
      color: pointColors[0],
    },
    {
      id: 'missing',
      label: 'Chưa mua',
      fullLabel: 'Chưa mua',
      values: [data.insuranceMissing],
      color: pointColors[1],
    },
  ];
  const typePoints = pointsFromRows(data.byType, true);
  const statusPoints = Object.entries(data.byFacilityStatus).map(
    ([id, visits]) => ({
      id,
      label: statusLabels[id] ?? id,
      fullLabel: statusLabels[id] ?? id,
      values: [visits ?? 0],
      color: statusColors[id] ?? chartColors.blue,
    }),
  );
  const agencyPoints = pointsFromRows(data.byAgency);

  return [
    {
      id: 'officers',
      title: 'Lượt kiểm tra theo cán bộ',
      kinds: ['bar', 'column'],
      series: visitSeries,
      points: officerPoints,
    },
    totalDataset(
      'group',
      'Nhóm cơ sở',
      ['donut', 'bar', 'column'],
      groupPoints,
    ),
    totalDataset(
      'insurance',
      'Bảo hiểm cháy, nổ bắt buộc',
      ['donut', 'bar', 'column'],
      insurancePoints,
      'Tính trên các lượt kiểm tra cơ sở thuộc diện mua bảo hiểm.',
    ),
    totalDataset(
      'types',
      'Loại kiểm tra',
      ['donut', 'bar', 'column'],
      typePoints,
    ),
    totalDataset(
      'status',
      'Trạng thái cơ sở',
      ['donut', 'bar', 'column'],
      statusPoints,
    ),
    totalDataset(
      'agencies',
      'Cơ quan phối hợp',
      ['bar', 'column'],
      agencyPoints,
      'Một lượt kiểm tra có thể có nhiều cơ quan phối hợp.',
    ),
  ];
}

export function mergeSeries(dataset: ChartDataset): ChartDataset {
  if (dataset.series.length === 1) return dataset;
  return {
    ...dataset,
    series: totalSeries,
    points: dataset.points.map((point) => ({
      ...point,
      values: [point.values.reduce((sum, value) => sum + value, 0)],
    })),
  };
}

export function pointTotal(
  point: ChartPoint,
  hidden: ReadonlySet<string>,
  series: ChartSeries[],
): number {
  return point.values.reduce(
    (total, value, index) =>
      total + (hidden.has(series[index]?.id ?? '') ? 0 : value),
    0,
  );
}

export function sortPoints(
  points: ChartPoint[],
  sort: ChartSort,
  total: (point: ChartPoint) => number,
): ChartPoint[] {
  return [...points].sort((left, right) => {
    if (sort === 'value') {
      const difference = total(right) - total(left);
      if (difference !== 0) return difference;
    }
    return left.label.localeCompare(right.label, 'vi');
  });
}
