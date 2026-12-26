import type { ColumnDef } from '@/shared/ui/data-table';
import { isNumeric } from './column-types';
import { CustomValueView } from './components/custom-value';
import type { CustomValues, TableColumn } from './types/table-column.types';

export function arrangeColumns<
  T extends { customValues?: CustomValues | null },
>(columns: ColumnDef<T>[], layout: TableColumn[] | undefined): ColumnDef<T>[] {
  if (!layout) return columns;
  const builtins = new Map(columns.map((column) => [column.id, column]));
  const managed = new Set(layout.map(({ id }) => id));
  const arranged = layout.flatMap((item): ColumnDef<T>[] => {
    if (item.hidden) return [];
    if (!item.builtin) return [customColumn(item)];
    const column = builtins.get(item.id);
    return column ? [{ ...column, header: item.label, hidden: false }] : [];
  });
  return [...arranged, ...columns.filter(({ id }) => !managed.has(id))];
}

function customColumn<T extends { customValues?: CustomValues | null }>(
  column: TableColumn,
): ColumnDef<T> {
  return {
    id: column.id,
    header: column.label,
    align: isNumeric(column.type) ? 'right' : 'left',
    cell: ({ customValues }) => (
      <span className="block max-w-84 wrap-anywhere whitespace-normal">
        <CustomValueView column={column} value={customValues?.[column.id]} />
      </span>
    ),
  };
}
