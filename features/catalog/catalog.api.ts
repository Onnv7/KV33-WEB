import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';
import type {
  AdminCatalogItem,
  Catalog,
  CatalogItem,
  ListedCatalogItem,
} from './types/catalog.types';

function catalogPath(catalog: Catalog) {
  return ApiPath.CATALOG + '/' + catalog;
}

function itemPath(catalog: Catalog, id: string) {
  return catalogPath(catalog) + '/' + encodeURIComponent(id);
}

export const catalogApi = {
  async list(catalog: Catalog) {
    const { data } = await axiosAuth.get<ApiResponse<CatalogItem[]>>(
      catalogPath(catalog),
    );
    return data.data;
  },
  async listWithHidden(catalog: Catalog) {
    const { data } = await axiosAuth.get<ApiResponse<ListedCatalogItem[]>>(
      catalogPath(catalog) + '/with-hidden',
    );
    return data.data;
  },
  async listAll(catalog: Catalog) {
    const { data } = await axiosAuth.get<ApiResponse<AdminCatalogItem[]>>(
      catalogPath(catalog) + '/all',
    );
    return data.data;
  },
  async create(catalog: Catalog, name: string) {
    await axiosAuth.post<ApiResponse>(catalogPath(catalog), { name });
  },
  async update(
    catalog: Catalog,
    id: string,
    fields: { name?: string; isActive?: boolean },
  ) {
    await axiosAuth.put<ApiResponse>(itemPath(catalog, id), fields);
  },
  async remove(catalog: Catalog, id: string) {
    await axiosAuth.delete<ApiResponse>(itemPath(catalog, id));
  },
};
