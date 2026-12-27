import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { facilityRoleColumn } from '@/features/facility/facility-column-rules';
import { useState } from 'react';
import { useResource } from '@/shared/hooks/use-resource';
import { dateRange } from '../date-ranges';
import { facetDimensions, facetName } from '../facets';
import type {
  ColumnFacet,
  Facet,
  FacetFilters,
  FacetItem,
} from '../types/facet.types';
import type { SummaryFilter } from '../types/report.types';
import { validRange } from '../components/report-controls';

type Selection = {
  facet: Facet | undefined;
  items: Partial<Record<Facet, FacetItem>>;
};

export function useReportSummary<
  T extends { columnFacets?: ColumnFacet<unknown>[] },
>(
  key: string | null,
  load: (filters: SummaryFilter) => Promise<T>,
  allowed?: (facet: Facet) => boolean,
) {
  const [range, setRange] = useState<SummaryFilter>(() => dateRange('today'));
  const [selection, setSelection] = useState<Selection>({
    facet: undefined,
    items: {},
  });
  const [previous, setPrevious] = useState<{ key: string | null; data: T }>();
  const dimensions = facetDimensions(
    previous?.key === key ? previous.data : undefined,
  ).filter(({ key }) => !allowed || allowed(key));
  const facilityLayout = useTableLayout('facility');
  const appendix = facilityRoleColumn(facilityLayout.data ?? [], 'appendix');
  const preferred = appendix ? (`column:${appendix.id}` as Facet) : undefined;
  const defaultFacet =
    dimensions.find(({ key }) => key === preferred)?.key ??
    dimensions[0]?.key ??
    'field';
  const facets = dimensions.map(({ key }) => key);
  const { items } = selection;
  const facet =
    selection.facet && facets.includes(selection.facet)
      ? selection.facet
      : defaultFacet;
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
    {
      onSuccess: (data) => {
        setPrevious({ key, data });
        const available = facetDimensions(data)
          .map(({ key }) => key)
          .filter((key) => !allowed || allowed(key));
        setSelection((current) => ({
          facet:
            current.facet && available.includes(current.facet)
              ? current.facet
              : undefined,
          items: Object.fromEntries(
            Object.entries(current.items).filter(([key]) =>
              available.includes(key as Facet),
            ),
          ),
        }));
      },
    },
  );

  return {
    ...resource,
    data:
      resource.data ??
      (resource.loading && previous?.key === key ? previous.data : undefined),
    filters,
    dimensions,
    valid,
    facet,
    active,
    changeRange: (patch: Partial<SummaryFilter>) =>
      setRange((current) => ({ ...current, ...patch })),
    selectFacet: (facet: Facet) =>
      setSelection((current) => ({ ...current, facet })),
    applyItem: (item: FacetItem) => {
      setSelection(({ items }) => {
        const next: Selection['items'] = { ...items, [facet]: item };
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
    clearItems: () => setSelection({ facet: defaultFacet, items: {} }),
  };
}
