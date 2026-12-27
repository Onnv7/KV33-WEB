import { useId, useState } from 'react';
import { useResource } from '@/shared/hooks/use-resource';
import DropList from '@/shared/ui/drop-list';
import { facetDimensions, facetRows, facetName, facets } from '../facets';
import { reportApi } from '../report.api';
import { penaltyApi } from '../penalty.api';
import { outreachApi } from '../outreach.api';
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
  source: 'report' | 'penalty' | 'outreach';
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
        : source === 'penalty'
          ? penaltyApi.summary(range)
          : outreachApi
              .summary(range)
              .then((data) => ({
                ...data,
                facets: {
                  field: [],
                  industry: [],
                  type: [],
                  officer: data.byOfficer.map((row) => ({
                    ...row,
                    id: row.officerId ?? 'none',
                    name: row.officerName ?? '',
                  })),
                  ward: data.byWard.map((row) => ({
                    ...row,
                    id: row.ward ?? 'none',
                    name: row.ward ?? 'Chưa phân loại',
                  })),
                },
              })),
    {
      onSuccess: (data) => {
        const available = facetDimensions<unknown>(data)
          .filter(
            ({ key }) =>
              source !== 'outreach' ||
              key === 'ward' ||
              key === 'officer' ||
              key.startsWith('column:'),
          )
          .map(({ key }) => key);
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
      ? facetRows<unknown>(options.data, facet)
          .filter(
            (row) =>
              source !== 'outreach' ||
              (facet !== 'officer' && facet !== 'ward') ||
              row.id !== 'none',
          )
          .map((row) => ({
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
            ...facetDimensions<unknown>(options.data)
              .filter(
                ({ key }) =>
                  source !== 'outreach' ||
                  key === 'ward' ||
                  key === 'officer' ||
                  key.startsWith('column:'),
              )
              .map(({ key, label }) => ({
                value: key,
                label,
              })),
          ]}
          onChange={(value) => {
            if (value === (facet ?? '')) return;
            if (facet)
              changeFilters(
                facet === 'officer' && source === 'outreach'
                  ? { officerId: undefined }
                  : { [facet]: undefined },
              );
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
          value={
            (facet === 'officer' && source === 'outreach'
              ? filters.officerId
              : facet && filters[facet]) ?? ''
          }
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
            changeFilters(
              facet === 'officer' && source === 'outreach'
                ? { officerId: value || undefined }
                : { [facet]: value || undefined },
            );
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
