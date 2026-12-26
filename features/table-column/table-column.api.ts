import { axiosAuth } from '@/shared/api/axios-auth';
import { ApiPath } from '@/shared/api/api-path.constant';
import type { ApiResponse } from '@/shared/types/api-response.types';
import type {
  ColumnChange,
  ColumnDraft,
  ManagedTable,
  ManagedTableColumn,
  TableColumn,
} from './types/table-column.types';

const tablePath = (table: ManagedTable) => `${ApiPath.TABLE_COLUMN}/${table}`;
const columnPath = (table: ManagedTable, id: string) =>
  `${tablePath(table)}/${encodeURIComponent(id)}`;

export const tableColumnApi = {
  async list(table: ManagedTable) {
    const { data } = await axiosAuth.get<ApiResponse<TableColumn[]>>(
      tablePath(table),
    );
    return data.data;
  },
  async listManaged(table: ManagedTable) {
    const { data } = await axiosAuth.get<ApiResponse<ManagedTableColumn[]>>(
      `${tablePath(table)}/manage`,
    );
    return data.data;
  },
  async create(table: ManagedTable, draft: ColumnDraft) {
    await axiosAuth.post<ApiResponse>(tablePath(table), draft);
  },
  async update(table: ManagedTable, id: string, change: ColumnChange) {
    await axiosAuth.put<ApiResponse>(columnPath(table, id), change);
  },
  async reorder(table: ManagedTable, ids: string[]) {
    await axiosAuth.put<ApiResponse>(`${tablePath(table)}/order`, { ids });
  },
  async remove(table: ManagedTable, id: string) {
    await axiosAuth.delete<ApiResponse>(columnPath(table, id));
  },
};
