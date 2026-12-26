import { useResource } from '@/shared/hooks/use-resource';
import { tableColumnApi } from '../table-column.api';
import type { ManagedTable } from '../types/table-column.types';

export function useTableLayout(table: ManagedTable) {
  return useResource('table-columns:' + table, () =>
    tableColumnApi.list(table),
  );
}
