import {
  facetDimensions,
  facetName,
  facetShortName,
  formatMetric,
  type Metric,
} from './facets';
import { percent } from './summary-charts';
import type { ChartDataset } from './types/chart.types';
import type { ColumnFacet, Facet, FacetRow } from './types/facet.types';

const colors = ['#257de0', '#c45d24', '#087f62', '#7c4dcc', '#a26909'];

export function facetChart<T>({
  facet,
  rows,
  totals,
  metric,
  metrics,
  money = false,
  columnFacets,
}: {
  facet: Facet;
  rows: FacetRow<T>[];
  totals: T;
  metric: Metric<T>;
  metrics: readonly Metric<T>[];
  money?: boolean;
  columnFacets?: ColumnFacet<T>[];
}): ChartDataset {
  const dimension = facetDimensions({ columnFacets }).find(
    ({ key }) => key === facet,
  );
  const scale = (value: number) =>
    money ? Math.round(value * 1_000_000) : value;
  const total = metric.value(totals);
  const donut =
    !dimension?.note &&
    rows.length > 0 &&
    rows.length <= 5 &&
    rows.reduce((sum, row) => sum + scale(metric.value(row)), 0) ===
      scale(total);
  return {
    id: `${facet}-${String(metric.key)}`,
    title: `${metric.label} theo ${dimension?.label ?? ''}`,
    note: dimension?.note,
    facet,
    shareTotal: scale(total),
    kinds: donut ? ['donut', 'bar'] : ['bar'],
    money,
    unit: money ? 'đồng' : metric.key === 'facilities' ? 'cơ sở' : undefined,
    series: [
      {
        id: 'total',
        label: money ? 'Tiền phạt (đồng)' : metric.label,
        color: colors[0],
      },
    ],
    points: rows.map((row, index) => {
      const label = facetName(facet, row);
      return {
        id: row.id,
        label: facetShortName(facet, row),
        fullLabel: label,
        values: [scale(metric.value(row))],
        color: donut ? colors[index] : undefined,
        details: [
          { label: metric.label, value: formatMetric(metric, row) },
          { label: 'Tỷ lệ', value: `${percent(metric.value(row), total)}%` },
          ...metrics
            .filter(({ key }) => key !== metric.key)
            .map((other) => ({
              label: other.label,
              value: formatMetric(other, row),
            })),
        ],
      };
    }),
  };
}
