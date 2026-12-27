import { useState } from 'react';
import {
  FacilityRecordStatus,
  facilityRecordStatusMap,
} from '@/shared/constants/enum.constant';
import {
  useAppData,
  useIndustryOptions,
} from '@/features/dashboard/context/app-data-provider';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { isChoice } from '@/features/table-column/column-types';
import { editableColumns } from '@/features/table-column/custom-values';
import type { FacilityFilters } from '../facility.api';

const statusOptions = Object.entries(facilityRecordStatusMap).map(
  ([value, label]) => ({ value: value as FacilityRecordStatus, label }),
);

export default function useFacilityFilter() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FacilityRecordStatus[]>([]);
  const [columnFilters, setColumnFilters] = useState<Record<string, string[]>>(
    {},
  );
  const [fieldFilters, setFieldFilters] = useState<string[]>([]);
  const [industryFilters, setIndustryFilters] = useState<string[]>([]);
  const { fieldOptions } = useAppData();
  const industryOptions = useIndustryOptions(fieldFilters);
  const layout = useTableLayout('facility');
  const filterColumns = editableColumns(layout.data ?? []).filter(
    (column) => isChoice(column.type) || column.type === 'BOOLEAN',
  );
  const resetFilters = () => {
    setSearch('');
    setStatusFilter([]);
    setColumnFilters({});
    setFieldFilters([]);
    setIndustryFilters([]);
  };
  const getFilters = (): FacilityFilters => {
    const available = industryOptions.map((option) => option.value);
    const chosen = industryFilters.filter((id) => available.includes(id));
    return {
      key: search,
      status: statusFilter,
      industry: chosen.length ? chosen : available,
      columns: filterColumns.flatMap((column) =>
        (columnFilters[column.id] ?? [])
          .filter(
            (id) =>
              id === 'none' ||
              (column.type === 'BOOLEAN'
                ? id === 'true'
                : column.options.some(
                    (option) => !option.hidden && option.id === id,
                  )),
          )
          .map((id) => `${column.id}:${id}`),
      ),
    };
  };
  return {
    search,
    getFilters,
    statusOptions,
    fieldOptions,
    industryOptions,
    statusFilter,
    setStatusFilter,
    filterColumns,
    columnFilters,
    setColumnFilters,
    fieldFilters,
    setFieldFilters,
    industryFilters,
    setIndustryFilters,
    handleSearchChange: setSearch,
    resetFilters,
  };
}
