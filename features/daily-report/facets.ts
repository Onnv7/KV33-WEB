import type { LucideIcon } from 'lucide-react';
import {
  facilityAppendixMap,
  facilityStatusMap,
  ownerTypeMap,
} from '@/shared/constants/enum.constant';
import type {
  ColumnFacet,
  Facet,
  FacetItem,
  FacetRows,
  FixedFacet,
} from './types/facet.types';

export const facetLabels = {
  appendix: 'Phụ lục',
  ownerType: 'Tổ chức/Cá nhân',
  field: 'Lĩnh vực',
  industry: 'Ngành nghề',
  ward: 'Phường/xã',
  facilityStatus: 'Trạng thái cơ sở',
  type: 'Loại kiểm tra',
  officer: 'Cán bộ',
} satisfies Record<FixedFacet, string>;

export const facets = Object.keys(facetLabels) as FixedFacet[];

export const appendixNote =
  'Một cơ sở có thể thuộc nhiều phụ lục nên cộng các mục có thể lớn hơn tổng chung.';

export const multipleColumnNote =
  'Một dòng có thể chọn nhiều mục nên cộng các mục có thể lớn hơn tổng chung.';

export function facetDimensions<T>(summary?: {
  columnFacets?: ColumnFacet<T>[];
}) {
  return [
    ...facets.map((key) => ({
      key: key as Facet,
      label: facetLabels[key],
      note: key === 'appendix' ? appendixNote : undefined,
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
    if (key.startsWith('column:')) {
      params.append('columns', `${key.slice(7)}:${value}`);
    } else {
      params.append(key, String(value));
    }
  }
  return params;
}

const enumLabels: Partial<Record<Facet, Record<string, string>>> = {
  appendix: facilityAppendixMap,
  ownerType: ownerTypeMap,
  facilityStatus: facilityStatusMap,
};

export function facetName(facet: Facet, { id, name }: FacetItem) {
  if (facet.startsWith('column:')) return name || 'Chưa phân loại';
  return id === 'none' ? 'Chưa phân loại' : (enumLabels[facet]?.[id] ?? name);
}

export function facetShortName(facet: Facet, item: FacetItem) {
  if (facet.startsWith('column:')) return facetName(facet, item);
  return facetName(facet, item)
    .replace(/^Phụ lục /, 'PL ')
    .replace(/^Lĩnh vực (cơ sở )?(?=\S)/, '')
    .replace(/^./, (letter) => letter.toLocaleUpperCase('vi'));
}

export function appendixName(id: string) {
  return facetName('appendix', { id, name: id });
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
