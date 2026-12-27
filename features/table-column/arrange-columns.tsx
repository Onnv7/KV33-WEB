import type { ColumnDef } from '@/shared/ui/data-table';
import { isNumeric } from './column-types';
import { CustomValueView } from './components/custom-value';
import type {
  ColumnGroup,
  CustomValues,
  TableColumn,
} from './types/table-column.types';
import { facilityRoleColumn } from '@/features/facility/facility-column-rules';

export function arrangeColumns<
  T extends {
    customValues?: CustomValues | null;
    facilityValues?: CustomValues | null;
  },
>(
  columns: ColumnDef<T>[],
  layout: TableColumn[] | undefined,
  facilityColumns: TableColumn[] = [],
  groups: ColumnGroup[] = [],
): ColumnDef<T>[] {
  if (!layout) return columns;
  const builtins = new Map(columns.map((column) => [column.id, column]));
  const managed = new Set(layout.map(({ id }) => id));
  const arranged = layout.flatMap((item): ColumnDef<T>[] => {
    if (item.hidden) return [];
    if (item.linkedRole && !builtins.has(item.id)) {
      const source = facilityRoleColumn(facilityColumns, item.linkedRole);
      return source
        ? [
            {
              id: item.id,
              header: item.label,
              cell: (row) => (
                <CustomValueView
                  column={source}
                  value={row.facilityValues?.[source.id]}
                />
              ),
            },
          ]
        : [];
    }
    if (!item.builtin) {
      const group = groups.find(({ id }) => id === item.groupId)?.name;
      return [{ ...customColumn<T>(item), group }];
    }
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
