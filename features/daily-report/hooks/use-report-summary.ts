import { useState } from 'react';
import { useResource } from '@/shared/hooks/use-resource';
import { dateRange } from '../date-ranges';
import { facetName, facets } from '../facets';
import type { Facet, FacetFilters, FacetItem } from '../types/facet.types';
import type { SummaryFilter } from '../types/report.types';
import { validRange } from '../components/report-controls';

type Selection = { facet: Facet; items: Partial<Record<Facet, FacetItem>> };

export function useReportSummary<T>(
  key: string | null,
  load: (filters: SummaryFilter) => Promise<T>,
) {
  const [range, setRange] = useState<SummaryFilter>(() => dateRange('today'));
  const [selection, setSelection] = useState<Selection>({
    facet: 'appendix',
    items: {},
  });
  const [previous, setPrevious] = useState<{ key: string | null; data: T }>();
  const { facet, items } = selection;
  const active = facets.flatMap((facet) => {
    const item = items[facet];
    return item ? [{ facet, id: item.id, name: facetName(facet, item) }] : [];
  });
  const facetFilters: FacetFilters = Object.fromEntries(
    active.map(({ facet, id }) => [facet, id]),
  );
  const filters = { ...range, ...facetFilters };
  const valid = validRange(filters);
  const resource = useResource(
    valid && key !== null ? JSON.stringify([key, filters]) : null,
    () => load(filters),
    { onSuccess: (data) => setPrevious({ key, data }) },
  );

  return {
    ...resource,
    data:
      resource.data ??
      (resource.loading && previous?.key === key ? previous.data : undefined),
    filters,
    valid,
    facet,
    active,
    changeRange: (patch: Partial<SummaryFilter>) =>
      setRange((current) => ({ ...current, ...patch })),
    selectFacet: (facet: Facet) =>
      setSelection((current) => ({ ...current, facet })),
    applyItem: (item: FacetItem) => {
      setSelection(({ facet, items }) => {
        const next = { ...items, [facet]: item };
        const index = facets.indexOf(facet);
        const rotated = [...facets.slice(index + 1), ...facets.slice(0, index)];
        return {
          items: next,
          facet: rotated.find((key) => !next[key]) ?? facet,
        };
      });
    },
    removeItem: (facet: Facet) =>
      setSelection((current) => ({
        ...current,
        items: { ...current.items, [facet]: undefined },
      })),
    clearItems: () => setSelection({ facet: 'appendix', items: {} }),
  };
}
