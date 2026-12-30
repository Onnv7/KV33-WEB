import { useMemo } from 'react';
import { useCatalogWithHidden } from '@/features/catalog/hooks/use-catalog';
import { useAppData } from '@/features/dashboard/context/app-data-provider';
import { useAllWardOptions } from '@/features/facility/wards';
import { facilityRoleColumn } from '@/features/facility/facility-column-rules';
import {
  customFilterColumns,
  isFilterableChoice,
  choiceFilterOptions,
  useColumnHeaderFilters,
} from '@/features/table-column/hooks/use-column-header-filters';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import type { ColumnDef, ColumnFilter } from '@/shared/ui/data-table';
import type { OfficerResource } from '../components/report-controls';
import type { HeaderFilters } from '../types/facet.types';

export function useListHeaderFilters(
  kind: 'report' | 'pending' | 'penalty' | 'outreach',
  filters: HeaderFilters,
  changeFilters: (patch: HeaderFilters) => void,
  officers?: OfficerResource,
  layout?: TableColumn[],
  facilityLayout?: TableColumn[],
) {
  const selected = filters.headerFilters ?? {};
  const types = useCatalogWithHidden('inspection-types');
  const wards = useAllWardOptions();
  const { fieldOptions, industryOptions } = useAppData();
  const officerOptions = (officers?.data ?? []).map(({ id, fullName }) => ({
    value: id,
    label: fullName,
  }));
  const missing = { value: 'none', label: 'Chưa nhập' };
  const sourceOptions: Record<string, { value: string; label: string }[]> = {
    ward: [...wards, missing],
    managementOfficer: [
      ...officerOptions.map(({ label }) => ({ value: label, label })),
      missing,
    ],
    field: [
      ...fieldOptions.map(({ label }) => ({ value: label, label })),
      missing,
    ],
    industry: [
      ...industryOptions.map(({ label }) => ({ value: label, label })),
      missing,
    ],
  };
  const customColumns = useMemo(() => {
    const result = customFilterColumns(layout);
    for (const item of layout ?? []) {
      const source = item.linkedRole
        ? facilityRoleColumn(facilityLayout ?? [], item.linkedRole)
        : (facilityLayout ?? []).find(({ id }) => id === item.sourceKey);
      if (
        !item.hidden &&
        source &&
        isFilterableChoice(source) &&
        item.id !== 'status'
      )
        result.push({ headerId: item.id, column: source });
    }
    return result;
  }, [layout, facilityLayout]);
  const customSelected = Object.fromEntries(
    Object.entries(selected)
      .filter(([key]) => key.startsWith('column:'))
      .map(([key, value]) => [key.slice(7), value]),
  );
  const update = (key: string, values: string[]) =>
    changeFilters({ headerFilters: { ...selected, [key]: values } });
  const custom = useColumnHeaderFilters(
    customColumns,
    customSelected,
    (id, values) => update(`column:${id}`, values),
  );
  const map = new Map<string, ColumnFilter>(custom.headerFilters);
  const texts = filters.textFilters ?? {};
  const addText = (headerId: string, columnId: string) =>
    map.set(headerId, {
      mode: 'text',
      options: [],
      selectedValues: [],
      value: texts[columnId] ?? '',
      onChange: () => undefined,
      onTextChange: (value) => {
        const next = { ...texts };
        if (value) next[columnId] = value;
        else delete next[columnId];
        changeFilters({ textFilters: next });
      },
    });
  const add = (
    id: string,
    key: string,
    options: { value: string; label: string }[],
  ) =>
    map.set(id, {
      options,
      selectedValues: selected[key] ?? [],
      onChange: (values) => update(key, values),
    });
  add('officer', 'officerId', [
    ...officerOptions,
    ...(kind === 'outreach' ? [missing] : []),
  ]);
  if (kind === 'report' || kind === 'pending')
    add('type', 'type', [
      ...(types.data ?? []).map(({ id, name }) => ({ value: id, label: name })),
      missing,
    ]);
  if (kind === 'pending')
    add('status', 'pendingStatus', [
      { value: 'postponed', label: 'Đã dời' },
      { value: 'overdue', label: 'Quá hạn' },
      { value: 'today', label: 'Hôm nay' },
    ]);
  if (kind === 'report') {
    const yesNo = [
      { value: 'true', label: 'Có' },
      { value: 'false', label: 'Không' },
    ];
    add('penalty', 'penalty', yesNo);
    add('postponed', 'postponed', yesNo);
    const status = facilityRoleColumn(facilityLayout ?? [], 'facilityStatus');
    if (status) add('status', 'facilityStatus', choiceFilterOptions(status));
    addText('facility', 'facility');
  }
  for (const column of [...(layout ?? []), ...(facilityLayout ?? [])]) {
    if (
      !column.hidden &&
      ['TEXT', 'LONG_TEXT', 'PHONE', 'EMAIL', 'URL'].includes(column.type ?? '')
    ) {
      addText(column.id, column.id);
    }
  }
  if (kind === 'outreach') add('ward', 'ward', [...wards, missing]);
  for (const item of layout ?? []) {
    if (!item.hidden && item.sourceKey && sourceOptions[item.sourceKey])
      add(item.id, `source:${item.sourceKey}`, sourceOptions[item.sourceKey]);
  }
  return map;
}

export function attachHeaderFilters<T>(
  columns: ColumnDef<T>[],
  filters: Map<string, ColumnFilter>,
) {
  return columns.map((column) => ({
    ...column,
    sort:
      column.id === 'actions'
        ? column.sort
        : (column.sort ?? {
            key: /^[\da-f-]{36}$/i.test(column.id)
              ? `column:${column.id}`
              : column.id,
          }),
    filter: filters.get(column.id) ?? column.filter,
  }));
}
