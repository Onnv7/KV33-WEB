import {
  BadgeDollarSign,
  Building2,
  ClipboardList,
  TriangleAlert,
} from 'lucide-react';
import { customValueText } from '@/features/table-column/custom-values';
import {
  formatCount,
  formatMetric,
  type Headline,
  type Metric,
} from './facets';
import type { PenaltySumColumn, PenaltyTotals } from './types/penalty.types';

export type PenaltyMetric = Metric<PenaltyTotals> & { money?: boolean };

export const penaltyFacilities: PenaltyMetric = {
  key: 'facilities',
  label: 'Cơ sở bị xử phạt',
  value: (row) => row.facilities,
};

export const penaltyVisits: PenaltyMetric = {
  key: 'penalties',
  label: 'Lượt xử phạt',
  value: (row) => row.penalties,
};

export function penaltySumMetric(column: PenaltySumColumn): PenaltyMetric {
  return {
    key: `sum:${column.id}`,
    label: column.label,
    value: (row) => row.sums[column.id] ?? 0,
    money: column.type === 'MONEY',
    format: (value) =>
      customValueText(
        {
          ...column,
          builtin: false,
          required: false,
          rules: {},
          options: [],
          hidden: false,
          locked: false,
        },
        value,
      ),
  };
}

export function primaryPenaltyMetric(columns: PenaltySumColumn[]) {
  const column = columns.find(({ type }) => type === 'MONEY') ?? columns[0];
  return column ? penaltySumMetric(column) : penaltyVisits;
}

export function penaltyMetrics(
  columns: PenaltySumColumn[],
): [PenaltyMetric, ...PenaltyMetric[]] {
  const primary = primaryPenaltyMetric(columns);
  return [
    primary,
    ...[
      penaltyVisits,
      penaltyFacilities,
      ...columns.map(penaltySumMetric),
    ].filter(({ key }) => key !== primary.key),
  ];
}

export function penaltyHeadlines(
  columns: PenaltySumColumn[],
): Headline<PenaltyTotals>[] {
  const selected = new Set(
    [
      ...columns.filter(({ type }) => type === 'MONEY'),
      ...columns.filter(({ type }) => type !== 'MONEY'),
    ]
      .slice(0, 3)
      .map(({ id }) => id),
  );
  const icons = [ClipboardList, TriangleAlert, BadgeDollarSign];
  const tones = [
    'bg-amber-50 text-amber-900',
    'bg-orange-50 text-orange-900',
    'bg-emerald-50 text-emerald-900',
  ];
  return [
    { ...penaltyFacilities, icon: Building2, tone: 'bg-blue-50 text-blue-800' },
    ...columns
      .filter(({ id }) => selected.has(id))
      .map((column, index) => ({
        ...penaltySumMetric(column),
        icon: column.type === 'MONEY' ? BadgeDollarSign : icons[index],
        tone: tones[index],
      })),
  ];
}

export function penaltyTotalLines(
  totals: Omit<PenaltyTotals, 'facilities'> & { facilities?: number },
  columns: PenaltySumColumn[],
) {
  return [
    ...(totals.facilities === undefined
      ? []
      : [
          {
            label: penaltyFacilities.label,
            value: formatCount(totals.facilities),
          },
        ]),
    { label: penaltyVisits.label, value: formatCount(totals.penalties) },
    ...columns.map((column) => {
      const metric = penaltySumMetric(column);
      return {
        label: metric.label,
        value: formatMetric(metric, {
          ...totals,
          facilities: totals.facilities ?? 0,
        }),
      };
    }),
  ];
}
