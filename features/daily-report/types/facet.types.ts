export type Facet =
  | 'appendix'
  | 'ownerType'
  | 'field'
  | 'industry'
  | 'ward'
  | 'facilityStatus'
  | 'type'
  | 'officer';

export type FacetFilters = Partial<Record<Facet, string>>;
export type FacetItem = { id: string; name: string };
export type FacetRow<T> = FacetItem & T;
export type FacetRows<T> = Record<Facet, FacetRow<T>[]>;
