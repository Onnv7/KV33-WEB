export type Catalog = 'inspection-types' | 'wards';
export type CatalogItem = { id: string; name: string };
export type ListedCatalogItem = CatalogItem & { isActive: boolean };
export type AdminCatalogItem = ListedCatalogItem & { inUse: boolean };
