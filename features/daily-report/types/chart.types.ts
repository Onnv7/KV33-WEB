export type ChartKind = 'column' | 'area' | 'bar' | 'donut';
export type ChartGrouping = 'day' | 'week' | 'month';
export type ChartSort = 'value' | 'name';

export type ChartSeries = { id: string; label: string; color: string };

export type ChartPoint = {
  id: string;
  label: string;
  fullLabel: string;
  values: number[];
  color?: string;
};

export type ChartDataset = {
  id: string;
  title: string;
  note?: string;
  kinds: ChartKind[];
  series: ChartSeries[];
  points: ChartPoint[];
  grouping?: ChartGrouping;
  regroup?: (grouping: ChartGrouping) => ChartDataset;
  headline?: string;
  money?: boolean;
};
