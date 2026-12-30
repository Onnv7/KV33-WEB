import { useMemo } from 'react';
import type { ColumnFilter } from '@/shared/ui/data-table';
import { isChoice } from '../column-types';
import { editableColumns } from '../custom-values';
import type { TableColumn } from '../types/table-column.types';

export type FilterOption = { value: string; label: string };

export type HeaderFilterColumn = { headerId: string; column: TableColumn };

export function isFilterableChoice(column: TableColumn) {
  return isChoice(column.type) || column.type === 'BOOLEAN';
}

export function choiceFilterOptions(column: TableColumn): FilterOption[] {
  return column.type === 'BOOLEAN'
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
}

export function customFilterColumns(
  layout: TableColumn[] | undefined,
): HeaderFilterColumn[] {
  return editableColumns(layout ?? [])
    .filter(isFilterableChoice)
    .map((column) => ({ headerId: column.id, column }));
}

export function orderedSelection(options: FilterOption[], values: string[]) {
  return options
    .map(({ value }) => value)
    .filter((value) => values.includes(value));
}

export function useColumnHeaderFilters(
  filterColumns: HeaderFilterColumn[],
  selected: Record<string, string[] | undefined>,
  onChange: (columnId: string, values: string[]) => void,
) {
  const entries = useMemo(
    () =>
      filterColumns.map(({ headerId, column }) => {
        const options = choiceFilterOptions(column);
        return {
          headerId,
          columnId: column.id,
          options,
          selectedValues: orderedSelection(options, selected[column.id] ?? []),
        };
      }),
    [filterColumns, selected],
  );

  const headerFilters = new Map<string, ColumnFilter>(
    entries.map(({ headerId, columnId, options, selectedValues }) => [
      headerId,
      {
        options,
        selectedValues,
        onChange: (values: string[]) =>
          onChange(columnId, orderedSelection(options, values)),
      },
    ]),
  );

  const columns = useMemo(
    () => [
      ...new Set(
        entries.flatMap(({ columnId, selectedValues }) =>
          selectedValues.map((value) => `${columnId}:${value}`),
        ),
      ),
    ],
    [entries],
  );

  return { headerFilters, columns };
}
