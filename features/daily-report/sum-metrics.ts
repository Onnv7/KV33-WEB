import { customValueText } from '@/features/table-column/custom-values';
import type { Metric } from './facets';

export type SumColumn = {
  id: string;
  label: string;
  type: 'INTEGER' | 'NUMBER' | 'MONEY';
};

export function sumMetric<T extends { sums: Record<string, number> }>(
  column: SumColumn,
): Metric<T> & { money: boolean } {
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
          groupId: null,
          role: null,
          linkedRole: null,
          required: false,
          rules: {},
          options: [],
          hidden: false,
          locked: false,
          fields: [],
          color: null,
          sourceKey: null,
        },
        value,
      ),
  };
}
