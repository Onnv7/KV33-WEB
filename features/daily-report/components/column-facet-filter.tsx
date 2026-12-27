import { useId, useState } from 'react';
import { useResource } from '@/shared/hooks/use-resource';
import DropList from '@/shared/ui/drop-list';
import { facetDimensions, facetRows, facetName, facets } from '../facets';
import { reportApi } from '../report.api';
import { penaltyApi } from '../penalty.api';
import type { Facet } from '../types/facet.types';
import type { SummaryFilter } from '../types/report.types';
import { LoadError, validRange } from './report-controls';

export function ColumnFacetFilter({
  filters,
  source,
  changeFilters,
  resourceKey,
}: {
  filters: SummaryFilter;
  source: 'report' | 'penalty';
  changeFilters: (patch: Partial<SummaryFilter>) => void;
  resourceKey: string;
}) {
  const facetId = useId();
  const itemId = useId();
  const [facet, setFacet] = useState<Facet | undefined>(() =>
    (Object.keys(filters) as Facet[]).find(
      (key) =>
        (facets.includes(key as (typeof facets)[number]) ||
          key.startsWith('column:')) &&
        filters[key] !== undefined,
    ),
  );
  const [selectedLabel, setSelectedLabel] = useState<string>();
  const { from, to, officerId } = filters;
  const range = { from, to, officerId };
  const options = useResource(
    validRange(range) ? JSON.stringify([resourceKey, range]) : null,
    async () =>
      source === 'report'
        ? reportApi.summary(range)
        : penaltyApi.summary(range),
    {
      onSuccess: (data) => {
        const available = facetDimensions<unknown>(data).map(({ key }) => key);
        const hidden = Object.keys(filters).filter(
          (key) =>
            key.startsWith('column:') && !available.includes(key as Facet),
        );
        if (hidden.length) {
          changeFilters(
            Object.fromEntries(hidden.map((key) => [key, undefined])),
          );
        }
        if (facet && !available.includes(facet)) {
          setFacet(undefined);
          setSelectedLabel(undefined);
        }
      },
    },
  );
  const items =
    facet && options.data
      ? facetRows<unknown>(options.data, facet).map((row) => ({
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
            ...facetDimensions<unknown>(options.data).map(({ key, label }) => ({
              value: key,
              label,
            })),
          ]}
          onChange={(value) => {
            if (value === (facet ?? '')) return;
            if (facet) changeFilters({ [facet]: undefined });
            setFacet(
              facetDimensions<unknown>(options.data).find(
                ({ key }) => key === value,
              )?.key,
            );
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
