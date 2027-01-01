import type { Facet } from './facet.types';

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
  details?: { label: string; value: string }[];
  from?: string;
  to?: string;
};

export type ChartDataset = {
  id: string;
  title: string;
  note?: string;
  kinds: ChartKind[];
  series: ChartSeries[];
  points: ChartPoint[];
  facet?: Facet;
  shareTotal?: number;
  grouping?: ChartGrouping;
  regroup?: (grouping: ChartGrouping) => ChartDataset;
  headline?: string;
  money?: boolean;
  unit?: string;
  grouped?: boolean;
};

export type ChartPointSelect = (
  dataset: ChartDataset,
  point: ChartPoint,
) => void;
