import { useMemo, useState } from 'react';
import {
  FacilityRecordStatus,
  facilityRecordStatusMap,
} from '@/shared/constants/enum.constant';
import {
  useAppData,
  useIndustryOptions,
} from '@/features/dashboard/context/app-data-provider';
import { isChoice } from '@/features/table-column/column-types';
import { editableColumns } from '@/features/table-column/custom-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import type { ColumnFilter } from '@/shared/ui/data-table';
import type { FacilityFilters } from '../facility.api';
import { facilityIndustryFilter } from './facility-industry-filter';

const statusOptions = Object.entries(facilityRecordStatusMap).map(
  ([value, label]) => ({ value: value as FacilityRecordStatus, label }),
);

export default function useFacilityFilter(
  layout: TableColumn[] | undefined,
  resetPage: () => void,
) {
  const [statusFilter, setStatusFilter] = useState<FacilityRecordStatus[]>([]);
  const [columnFilters, setColumnFilters] = useState<Record<string, string[]>>(
    {},
  );
  const [fieldFilters, setFieldFilters] = useState<string[]>([]);
  const [industryFilters, setIndustryFilters] = useState<string[]>([]);
  const { fieldOptions, industryOptions: allIndustryOptions } = useAppData();
  const fieldIndustryOptions = useIndustryOptions(fieldFilters);
  const industryOptions = fieldFilters.length
    ? fieldIndustryOptions
    : allIndustryOptions;
  const { selected: selectedIndustries, ids: industry } = useMemo(
    () =>
      facilityIndustryFilter(industryOptions, fieldFilters, industryFilters),
    [industryOptions, fieldFilters, industryFilters],
  );

  const clearColumnFilters = () => {
    setStatusFilter([]);
    setColumnFilters({});
    setFieldFilters([]);
    setIndustryFilters([]);
  };

  const customFilters = useMemo(
    () =>
      editableColumns(layout ?? [])
        .filter((column) => isChoice(column.type) || column.type === 'BOOLEAN')
        .map((column) => {
          const options =
            column.type === 'BOOLEAN'
              ? [
                  { value: 'true', label: 'Có' },
                  { value: 'none', label: 'Không' },
                ]
              : [
                  ...column.options
                    .filter(({ hidden }) => !hidden)
                    .map(({ id, label }) => ({ value: id, label })),
                  { value: 'none', label: 'Chưa nhập' },
                ];
          return {
            id: column.id,
            options,
            selectedValues: options
              .map(({ value }) => value)
              .filter((value) => columnFilters[column.id]?.includes(value)),
          };
        }),
    [layout, columnFilters],
  );

  const headerFilters = new Map<string, ColumnFilter>([
    [
      'facilityRecordStatus',
      {
        options: statusOptions,
        selectedValues: statusFilter,
        onChange: (values) => {
          setStatusFilter(
            statusOptions
              .filter(({ value }) => values.includes(value))
              .map(({ value }) => value),
          );
          resetPage();
        },
      },
    ],
    [
      'field',
      {
        options: fieldOptions,
        selectedValues: fieldFilters,
        onChange: (values) => {
          setFieldFilters(values);
          resetPage();
        },
      },
    ],
    [
      'industry',
      {
        options: industryOptions,
        selectedValues: selectedIndustries,
        onChange: (values) => {
          setIndustryFilters(values);
          resetPage();
        },
      },
    ],
    ...customFilters.map(
      ({ id, options, selectedValues }) =>
        [
          id,
          {
            options,
            selectedValues,
            onChange: (values: string[]) => {
              setColumnFilters((previous) => ({ ...previous, [id]: values }));
              resetPage();
            },
          },
        ] as const,
    ),
  ]);

  const filters = useMemo<FacilityFilters>(
    () => ({
      status: statusFilter,
      industry,
      columns: customFilters.flatMap(({ id, selectedValues }) =>
        selectedValues.map((value) => `${id}:${value}`),
      ),
    }),
    [statusFilter, industry, customFilters],
  );

  return {
    filters,
    headerFilters,
    clearColumnFilters,
    hasColumnFilters: !!(
      statusFilter.length ||
      fieldFilters.length ||
      selectedIndustries.length ||
      filters.columns?.length
    ),
  };
}
