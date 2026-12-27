import { useResource } from '@/shared/hooks/use-resource';
import { tableColumnApi } from '../table-column.api';
import type { ColumnGroup, ManagedTable } from '../types/table-column.types';

export function useColumnGroups(
  table: ManagedTable,
  options?: { onSuccess?: (groups: ColumnGroup[]) => void },
) {
  return useResource(
    'column-groups:' + table,
    () => tableColumnApi.listGroups(table),
    options,
  );
}
