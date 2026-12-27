import { columnSections } from '../group-layout';
import type { ManagedTable, TableColumn } from '../types/table-column.types';
import { useColumnGroups } from './use-column-groups';

export function useColumnSections(table: ManagedTable, columns: TableColumn[]) {
  const groups = useColumnGroups(table);
  return {
    sections: groups.loading ? [] : columnSections(columns, groups.data ?? []),
    grouped: Boolean(groups.data?.length),
  };
}
