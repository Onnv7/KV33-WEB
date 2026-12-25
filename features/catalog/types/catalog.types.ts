export type Catalog = 'inspection-types' | 'coordinating-agencies';
export type CatalogItem = { id: string; name: string };
export type AdminCatalogItem = CatalogItem & {
  isActive: boolean;
  inUse: boolean;
};
