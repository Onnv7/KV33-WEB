import { axiosAuth } from '@/shared/api/axios-auth';
import { ApiPath } from '@/shared/api/api-path.constant';
import type { ApiResponse } from '@/shared/types/api-response.types';
import type {
  ColumnChange,
  ColumnColor,
  ColumnDraft,
  ColumnGroup,
  ColumnGroupLayout,
  ManagedTable,
  ManagedTableColumn,
  TableColumn,
} from './types/table-column.types';

const tablePath = (table: ManagedTable) => `${ApiPath.TABLE_COLUMN}/${table}`;
const columnPath = (table: ManagedTable, id: string) =>
  `${tablePath(table)}/${encodeURIComponent(id)}`;
const groupsPath = (table: ManagedTable) => `${tablePath(table)}/groups`;
const groupPath = (table: ManagedTable, id: string) =>
  `${groupsPath(table)}/${encodeURIComponent(id)}`;

const withColor = <T extends TableColumn>(column: T): T => ({
  ...column,
  color: column.color ?? null,
});

export const tableColumnApi = {
  async resolveLocation(url: string) {
    const { data } = await axiosAuth.post<ApiResponse<{ url: string }>>(
      '/location/resolve',
      { url },
    );
    return data.data.url;
  },
  async list(table: ManagedTable) {
    const { data } = await axiosAuth.get<ApiResponse<TableColumn[]>>(
      tablePath(table),
    );
    return data.data.map(withColor);
  },
  async listManaged(table: ManagedTable) {
    const { data } = await axiosAuth.get<ApiResponse<ManagedTableColumn[]>>(
      `${tablePath(table)}/manage`,
    );
    return data.data.map(withColor);
  },
  async create(table: ManagedTable, draft: ColumnDraft) {
    await axiosAuth.post<ApiResponse>(tablePath(table), draft);
  },
  async update(table: ManagedTable, id: string, change: ColumnChange) {
    await axiosAuth.put<ApiResponse>(columnPath(table, id), change);
  },
  async setColors(
    table: ManagedTable,
    color: Extract<ColumnColor, 'auto'> | null,
  ) {
    await axiosAuth.put<ApiResponse>(`${tablePath(table)}/colors`, { color });
  },
  async reorder(table: ManagedTable, ids: string[]) {
    await axiosAuth.put<ApiResponse>(`${tablePath(table)}/order`, { ids });
  },
  async listGroups(table: ManagedTable) {
    const { data } = await axiosAuth.get<ApiResponse<ColumnGroup[]>>(
      groupsPath(table),
    );
    return data.data;
  },
  async createGroup(table: ManagedTable, name: string) {
    await axiosAuth.post<ApiResponse>(groupsPath(table), { name });
  },
  async renameGroup(table: ManagedTable, id: string, name: string) {
    await axiosAuth.put<ApiResponse>(groupPath(table, id), { name });
  },
  async arrangeGroups(table: ManagedTable, groups: ColumnGroupLayout[]) {
    await axiosAuth.put<ApiResponse>(`${groupsPath(table)}/layout`, { groups });
  },
  async removeGroup(table: ManagedTable, id: string) {
    await axiosAuth.delete<ApiResponse>(groupPath(table, id));
  },
  async remove(table: ManagedTable, id: string) {
    await axiosAuth.delete<ApiResponse>(columnPath(table, id));
  },
};
