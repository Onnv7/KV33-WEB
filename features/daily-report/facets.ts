import type { LucideIcon } from 'lucide-react';
import {
  facilityAppendixMap,
  facilityStatusMap,
  ownerTypeMap,
} from '@/shared/constants/enum.constant';
import type { Facet, FacetItem } from './types/facet.types';

export const facetLabels = {
  appendix: 'Phụ lục',
  ownerType: 'Tổ chức/Cá nhân',
  field: 'Lĩnh vực',
  industry: 'Ngành nghề',
  ward: 'Phường/xã',
  facilityStatus: 'Trạng thái cơ sở',
  type: 'Loại kiểm tra',
  officer: 'Cán bộ',
} satisfies Record<Facet, string>;

export const facets = Object.keys(facetLabels) as Facet[];

export const appendixNote =
  'Một cơ sở có thể thuộc nhiều phụ lục nên cộng các mục có thể lớn hơn tổng chung.';

const enumLabels: Partial<Record<Facet, Record<string, string>>> = {
  appendix: facilityAppendixMap,
  ownerType: ownerTypeMap,
  facilityStatus: facilityStatusMap,
};

export function facetName(facet: Facet, { id, name }: FacetItem) {
  return id === 'none' ? 'Chưa phân loại' : (enumLabels[facet]?.[id] ?? name);
}

export function facetShortName(facet: Facet, item: FacetItem) {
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
  key: keyof T;
  label: string;
  value: (totals: T) => number;
  format?: (value: number) => string;
};

export type Headline<T> = Metric<T> & { icon: LucideIcon; tone: string };

export function formatMetric<T>(metric: Metric<T>, totals: T) {
  return (metric.format ?? formatCount)(metric.value(totals));
}
