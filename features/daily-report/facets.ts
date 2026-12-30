import type { LucideIcon } from 'lucide-react';
import type {
  ColumnFacet,
  Facet,
  FacetItem,
  FacetRows,
  FixedFacet,
} from './types/facet.types';

export const facetLabels = {
  field: 'Lĩnh vực',
  industry: 'Ngành nghề',
  ward: 'Phường/xã',
  type: 'Loại kiểm tra',
  officer: 'Cán bộ',
} satisfies Record<FixedFacet, string>;

export const facets = Object.keys(facetLabels) as FixedFacet[];

export const multipleColumnNote =
  'Một dòng có thể chọn nhiều mục nên cộng các mục có thể lớn hơn tổng chung.';

export function facetDimensions<T>(summary?: {
  columnFacets?: ColumnFacet<T>[];
}) {
  return [
    ...facets.map((key) => ({
      key: key as Facet,
      label: facetLabels[key],
      note: undefined as string | undefined,
    })),
    ...(summary?.columnFacets ?? []).map((column) => ({
      key: `column:${column.id}` as Facet,
      label: column.label,
      note: column.multiple ? multipleColumnNote : undefined,
    })),
  ];
}

export function facetRows<T>(
  summary: { facets: FacetRows<T>; columnFacets?: ColumnFacet<T>[] },
  facet: Facet,
) {
  if (!facet.startsWith('column:')) {
    return summary.facets[facet as FixedFacet];
  }
  const column = summary.columnFacets?.find(
    ({ id }) => facet === `column:${id}`,
  );
  return column?.rows ?? [];
}

export function facetParams(filters: object) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null) continue;
    if (key === 'headerFilters') {
      for (const [name, values] of Object.entries(
        value as Record<string, string[]>,
      )) {
        for (const item of values) {
          if (name.startsWith('column:'))
            params.append('columns', `${name.slice(7)}:${item}`);
          else if (name.startsWith('source:'))
            params.append('source', `${name.slice(7)}:${item}`);
          else params.append(name, item);
        }
      }
    } else if (key === 'textFilters') {
      for (const [columnId, text] of Object.entries(
        value as Record<string, string>,
      )) {
        if (text.trim()) params.append('text', `${columnId}:${text.trim()}`);
      }
    } else if (key.startsWith('column:')) {
      params.append('columns', `${key.slice(7)}:${value}`);
    } else {
      params.append(key, String(value));
    }
  }
  return params;
}

export function facetName(facet: Facet, { id, name }: FacetItem) {
  if (facet.startsWith('column:')) return name || 'Chưa phân loại';
  return id === 'none' ? 'Chưa phân loại' : name;
}

export function facetShortName(facet: Facet, item: FacetItem) {
  if (facet.startsWith('column:')) return facetName(facet, item);
  return facetName(facet, item)
    .replace(/^Phụ lục /, 'PL ')
    .replace(/^Lĩnh vực (cơ sở )?(?=\S)/, '')
    .replace(/^./, (letter) => letter.toLocaleUpperCase('vi'));
}

export const formatCount = (value: number) => value.toLocaleString('vi-VN');

export type Metric<T> = {
  key: keyof T | `sum:${string}`;
  label: string;
  value: (totals: T) => number;
  format?: (value: number) => string;
};

export type Headline<T> = Metric<T> & { icon: LucideIcon; tone: string };

export function formatMetric<T>(metric: Metric<T>, totals: T) {
  return (metric.format ?? formatCount)(metric.value(totals));
}
