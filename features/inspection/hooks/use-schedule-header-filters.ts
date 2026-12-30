import { useCatalogWithHidden } from '@/features/catalog/hooks/use-catalog';
import { useAppData } from '@/features/dashboard/context/app-data-provider';
import { useAllWardOptions } from '@/features/facility/wards';
import {
  choiceFilterOptions,
  customFilterColumns,
  isFilterableChoice,
  type FilterOption,
} from '@/features/table-column/hooks/use-column-header-filters';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import type { Officer } from '@/features/account/account.api';
import type { ColumnFilter } from '@/shared/ui/data-table';
import { inspectionStatusOptions } from '../labels';
import type { InspectionStatus } from '../types/inspection.types';

export function useScheduleHeaderFilters({
  selected,
  onChange,
  statusList,
  onStatusChange,
  isManager,
  officers,
  layout,
  facilityLayout,
}: {
  selected: Record<string, string[]>;
  onChange: (key: string, values: string[]) => void;
  statusList: InspectionStatus[];
  onStatusChange: (values: InspectionStatus[]) => void;
  isManager: boolean;
  officers: Officer[];
  layout?: TableColumn[];
  facilityLayout?: TableColumn[];
}) {
  const types = useCatalogWithHidden('inspection-types');
  const wards = useAllWardOptions();
  const { fieldOptions, industryOptions } = useAppData();
  const missing = { value: 'none', label: 'Chưa nhập' };
  const byLabel = (options: { label: string }[]) => [
    ...options.map(({ label }) => ({ value: label, label })),
    missing,
  ];
  const officerOptions = officers.map(({ id, fullName }) => ({
    value: id,
    label: fullName,
  }));
  const sourceOptions: Record<string, FilterOption[]> = {
    ward: [...wards, missing],
    field: byLabel(fieldOptions),
    industry: byLabel(industryOptions),
    ...(isManager && {
      managementOfficer: byLabel(officerOptions),
    }),
  };

  const map = new Map<string, ColumnFilter>();
  const add = (headerId: string, key: string, options: FilterOption[]) =>
    map.set(headerId, {
      options,
      selectedValues: selected[key] ?? [],
      onChange: (values) => onChange(key, values),
    });

  add('ward', 'ward', [...wards, missing]);
  add(
    'inspectionType',
    'type',
    (types.data ?? []).map(({ id, name }) => ({ value: id, label: name })),
  );
  if (isManager) add('officer', 'officer', officerOptions);
  map.set('status', {
    options: inspectionStatusOptions,
    selectedValues: statusList,
    onChange: (values) => onStatusChange(values as InspectionStatus[]),
  });

  for (const { headerId, column } of customFilterColumns(layout))
    add(headerId, `column:${column.id}`, choiceFilterOptions(column));

  for (const item of layout ?? []) {
    if (item.hidden || !item.sourceKey) continue;
    const source = facilityLayout?.find(({ id }) => id === item.sourceKey);
    if (source && !source.builtin && isFilterableChoice(source))
      add(item.id, `column:${source.id}`, choiceFilterOptions(source));
    else if (sourceOptions[item.sourceKey])
      add(item.id, `source:${item.sourceKey}`, sourceOptions[item.sourceKey]);
  }
  return map;
}

export function scheduleFilterParams(selected: Record<string, string[]>) {
  const prefixed = (prefix: string) =>
    Object.entries(selected).flatMap(([key, values]) =>
      key.startsWith(prefix)
        ? values.map((value) => `${key.slice(prefix.length)}:${value}`)
        : [],
    );
  const list = (values: string[] | undefined) =>
    values?.length ? values : undefined;
  return {
    ward: list(selected.ward),
    type: list(selected.type),
    officer: list(selected.officer),
    columns: list(prefixed('column:')),
    source: list(prefixed('source:')),
  };
}
