import type { TableColumn } from '@/features/table-column/types/table-column.types';

export function yesNo(value: boolean | null) {
  return value ? 'Có' : 'Không';
}

export function reportText(value?: string | null) {
  return value?.trim() ? value : 'Không';
}

export function hasStatusColumn(layout: TableColumn[] | undefined) {
  return Boolean(layout?.some((column) => column.id === 'status'));
}

export function withReportStatus<T extends { id?: string }>(
  columns: T[],
  layout: TableColumn[] | undefined,
) {
  if (!layout || hasStatusColumn(layout)) return columns;
  return columns.filter((column) => column.id !== 'status');
}
