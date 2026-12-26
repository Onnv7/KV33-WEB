import {
  BadgeDollarSign,
  Building2,
  ClipboardList,
  TriangleAlert,
} from 'lucide-react';
import { formatCount, type Headline, type Metric } from './facets';
import { fineText } from './penalty-values';
import type { PenaltyTotals } from './types/penalty.types';

const facilities = {
  key: 'facilities',
  label: 'Cơ sở',
  value: (row: PenaltyTotals) => row.facilities,
} as const;
const penalties = {
  key: 'penalties',
  label: 'Lượt xử phạt',
  value: (row: PenaltyTotals) => row.penalties,
} as const;
const shortcomings = {
  key: 'shortcomingCount',
  label: 'Tồn tại',
  value: (row: PenaltyTotals) => row.shortcomingCount,
} as const;
const violations = {
  key: 'violationCount',
  label: 'Hành vi',
  value: (row: PenaltyTotals) => row.violationCount,
} as const;
const fine = {
  key: 'fineMillions',
  label: 'Tiền phạt',
  value: (row: PenaltyTotals) => row.fineMillions,
  format: fineText,
} as const;

export const penaltyMetrics: [
  Metric<PenaltyTotals>,
  ...Metric<PenaltyTotals>[],
] = [fine, facilities, penalties, shortcomings, violations];

export const penaltyHeadlines: Headline<PenaltyTotals>[] = [
  {
    ...facilities,
    label: 'Cơ sở bị xử phạt',
    icon: Building2,
    tone: 'bg-blue-50 text-blue-800',
  },
  {
    ...shortcomings,
    label: 'Tồn tại thiếu sót',
    icon: ClipboardList,
    tone: 'bg-amber-50 text-amber-900',
  },
  {
    ...violations,
    label: 'Hành vi VPHC',
    icon: TriangleAlert,
    tone: 'bg-orange-50 text-orange-900',
  },
  { ...fine, icon: BadgeDollarSign, tone: 'bg-emerald-50 text-emerald-900' },
];

export function penaltyTotalLines(
  totals: Omit<PenaltyTotals, 'facilities'> & { facilities?: number },
) {
  return [
    ...(totals.facilities === undefined
      ? []
      : [{ label: 'Cơ sở', value: formatCount(totals.facilities) }]),
    { label: 'Lượt xử phạt', value: formatCount(totals.penalties) },
    { label: 'Tồn tại thiếu sót', value: formatCount(totals.shortcomingCount) },
    { label: 'Hành vi VPHC', value: formatCount(totals.violationCount) },
    { label: 'Tiền phạt', value: fineText(totals.fineMillions) },
  ];
}

export function penaltyDescription(value?: string | null) {
  return value?.trim() || 'Không có';
}
