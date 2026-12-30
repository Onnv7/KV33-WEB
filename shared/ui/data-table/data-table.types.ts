import { ReactNode } from 'react';
export type ColumnTone = {
  header: string;
  cell: string;
  swatch: string;
};

export type ColumnFilter = {
  mode?: 'multi' | 'text';
  options: { value: string; label: string }[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
  value?: string;
  onTextChange?: (value: string) => void;
};

export type TableSorting = {
  sortBy: string;
  sortDir: 'asc' | 'desc';
};

export type ColumnDef<T> = {
  id: string;
  accessorKey?: keyof T;
  header: string;
  group?: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  cell?: (row: T) => ReactNode;
  hidden?: boolean;
  hideable?: boolean;
  tone?: ColumnTone;
  sort?: { key: string };
  filter?: ColumnFilter;
};

export type PaginationConfig = {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

export type DataTableProps<T> = {
  mobileCards?: boolean;
  tableId: string;
  columns: ColumnDef<T>[];
  data: T[];
  loading?: boolean;
  getRowId: (row: T) => string;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  onRowDoubleClick?: (row: T) => void;
  pagination?: PaginationConfig;
  sorting?: TableSorting;
  onSortChange?: (sorting: TableSorting) => void;

  selectable?: boolean;
  selectedRowIds?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  canSelectRow?: (row: T) => boolean;
};
