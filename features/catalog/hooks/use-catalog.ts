import { useResource } from '@/shared/hooks/use-resource';
import { catalogApi } from '../catalog.api';
import type { Catalog } from '../types/catalog.types';

export function useCatalog(catalog: Catalog) {
  return useResource('catalog:' + catalog, () => catalogApi.list(catalog));
}

export function useCatalogWithHidden(catalog: Catalog) {
  return useResource('catalog-with-hidden:' + catalog, () =>
    catalogApi.listWithHidden(catalog),
  );
}
