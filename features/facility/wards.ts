'use client';

import { useMemo } from 'react';
import {
  useCatalog,
  useCatalogWithHidden,
} from '@/features/catalog/hooks/use-catalog';

export type WardOption = { value: string; label: string };

export function wardChoices(options: WardOption[], current?: string | null) {
  return current && !options.some(({ value }) => value === current)
    ? [...options, { value: current, label: current }]
    : options;
}

export function useWardOptions(): WardOption[] {
  const { data } = useCatalog('wards');
  return useMemo(
    () => (data ?? []).map(({ name }) => ({ value: name, label: name })),
    [data],
  );
}

export function useAllWardOptions(): WardOption[] {
  const { data } = useCatalogWithHidden('wards');
  return useMemo(
    () =>
      (data ?? []).map(({ name, isActive }) => ({
        value: name,
        label: isActive ? name : name + ' (đã ẩn)',
      })),
    [data],
  );
}
