import { useId, useState } from 'react';
import { useResource } from '@/shared/hooks/use-resource';
import DropList from '@/shared/ui/drop-list';
import { facetLabels, facetName, facets } from '../facets';
import { penaltyApi } from '../penalty.api';
import type { Facet } from '../types/facet.types';
import type { PenaltyFilter } from '../types/penalty.types';
import { LoadError, validRange } from './report-controls';

export function PenaltyFacetFilter({
  filters,
  changeFilters,
  resourceKey,
}: {
  filters: PenaltyFilter;
  changeFilters: (patch: Partial<PenaltyFilter>) => void;
  resourceKey: string;
}) {
  const facetId = useId();
  const itemId = useId();
  const [facet, setFacet] = useState<Facet | undefined>(() =>
    facets.find((key) => filters[key] !== undefined),
  );
  const [selectedLabel, setSelectedLabel] = useState<string>();
  const { from, to, officerId } = filters;
  const range = { from, to, officerId };
  const options = useResource(
    facet && validRange(range) ? JSON.stringify([resourceKey, range]) : null,
    () => penaltyApi.summary(range),
  );
  const items =
    facet && options.data
      ? options.data.facets[facet].map((row) => ({
          value: row.id,
          label: facetName(facet, row),
        }))
      : [];

  return (
    <>
      <div className="w-full sm:w-48">
        <label htmlFor={facetId} className="mb-1.5 block text-sm font-medium">
          Phân loại
        </label>
        <DropList
          id={facetId}
          value={facet ?? ''}
          showSearch={false}
          options={[
            { value: '', label: 'Tất cả phân loại' },
            ...facets.map((key) => ({ value: key, label: facetLabels[key] })),
          ]}
          onChange={(value) => {
            if (value === (facet ?? '')) return;
            if (facet) changeFilters({ [facet]: undefined });
            setFacet(facets.find((key) => key === value));
            setSelectedLabel(undefined);
          }}
        />
      </div>
      <div className="w-full sm:w-48">
        <label htmlFor={itemId} className="mb-1.5 block text-sm font-medium">
          Mục
        </label>
        <DropList
          id={itemId}
          value={(facet && filters[facet]) ?? ''}
          selectedLabel={
            items.find(({ value }) => facet && filters[facet] === value)
              ?.label ?? selectedLabel
          }
          placeholder={options.loading ? 'Đang tải…' : 'Tất cả mục'}
          disabled={
            !facet || (!options.data && !filters[facet]) || !validRange(range)
          }
          options={[{ value: '', label: 'Tất cả mục' }, ...items]}
          onChange={(value) => {
            if (!facet) return;
            setSelectedLabel(items.find((item) => item.value === value)?.label);
            changeFilters({ [facet]: value || undefined });
          }}
        />
      </div>
      {options.error && (
        <LoadError retry={options.retry}>
          Không tải được các mục phân loại.
        </LoadError>
      )}
    </>
  );
}
