export type FixedFacet =
  | 'appendix'
  | 'ownerType'
  | 'field'
  | 'industry'
  | 'ward'
  | 'facilityStatus'
  | 'type'
  | 'officer';

export type Facet = FixedFacet | `column:${string}`;
export type FacetFilters = Partial<Record<Facet, string>>;
export type FacetItem = { id: string; name: string };
export type FacetRow<T> = FacetItem & T;
export type FacetRows<T> = Record<FixedFacet, FacetRow<T>[]>;
export type ColumnFacet<T> = {
  id: string;
  label: string;
  multiple: boolean;
  rows: FacetRow<T>[];
};
