import { ReactNode } from 'react';

export type ColumnDef<T> = {
  accessorKey?: keyof T;
  header: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  cell?: (row: T) => ReactNode;
  hidden?: boolean;
};

export type PaginationConfig = {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

export type DataTableProps<T> = {
  columns: ColumnDef<T>[];
  data: T[];
  loading?: boolean;
  getRowId: (row: T) => string;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  onRowDoubleClick?: (row: T) => void;
  pagination?: PaginationConfig;

  selectable?: boolean;
  selectedRowIds?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;

  canSelectRow?: (row: T) => boolean;
};
