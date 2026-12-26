export type Catalog = 'inspection-types';
export type CatalogItem = { id: string; name: string };
export type AdminCatalogItem = CatalogItem & {
  isActive: boolean;
  inUse: boolean;
};
