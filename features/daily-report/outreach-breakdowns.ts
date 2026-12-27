import {
  BadgeDollarSign,
  Building2,
  ClipboardList,
  TriangleAlert,
} from 'lucide-react';
import { sumMetric } from './sum-metrics';
import {
  formatCount,
  formatMetric,
  type Headline,
  type Metric,
} from './facets';
import type { OutreachTotals } from './types/outreach.types';
import type { SumColumn } from './sum-metrics';

export type OutreachMetric = Metric<OutreachTotals> & { money?: boolean };

export const outreachSumMetric = sumMetric<OutreachTotals>;

export const outreachFacilities: OutreachMetric = {
  key: 'facilities',
  label: 'Cơ sở được tuyên truyền',
  value: (row) => row.facilities,
};

export const outreachVisits: OutreachMetric = {
  key: 'rows',
  label: 'Lượt tuyên truyền',
  value: (row) => row.rows,
};

export function primaryOutreachMetric(columns: SumColumn[]) {
  const column = columns.find(({ type }) => type === 'MONEY') ?? columns[0];
  return column ? outreachSumMetric(column) : outreachVisits;
}

export function outreachMetrics(
  columns: SumColumn[],
): [OutreachMetric, ...OutreachMetric[]] {
  const primary = primaryOutreachMetric(columns);
  return [
    primary,
    ...[
      outreachVisits,
      outreachFacilities,
      ...columns.map(outreachSumMetric),
    ].filter(({ key }) => key !== primary.key),
  ];
}

export function outreachHeadlines(
  columns: SumColumn[],
): Headline<OutreachTotals>[] {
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
    {
      ...outreachFacilities,
      icon: Building2,
      tone: 'bg-blue-50 text-blue-800',
    },
    ...columns
      .filter(({ id }) => selected.has(id))
      .map((column, index) => ({
        ...outreachSumMetric(column),
        icon: column.type === 'MONEY' ? BadgeDollarSign : icons[index],
        tone: tones[index],
      })),
  ];
}

export function outreachTotalLines(
  totals: Omit<OutreachTotals, 'facilities'> & { facilities?: number },
  columns: SumColumn[],
) {
  return [
    ...(totals.facilities === undefined
      ? []
      : [
          {
            label: outreachFacilities.label,
            value: formatCount(totals.facilities),
          },
        ]),
    { label: outreachVisits.label, value: formatCount(totals.rows) },
    ...columns.map((column) => {
      const metric = outreachSumMetric(column);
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
