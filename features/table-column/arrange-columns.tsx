import type { ColumnDef } from '@/shared/ui/data-table';
import { columnPalette, resolveColumnColors } from './column-colors';
import { isNumeric } from './column-types';
import { CustomValueView } from './components/custom-value';
import { SourceValueView } from './components/source-value';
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
    sourceSnapshot?: CustomValues | null;
  },
>(
  columns: ColumnDef<T>[],
  layout: TableColumn[] | undefined,
  facilityColumns: TableColumn[] = [],
  groups: ColumnGroup[] = [],
  showSnapshot = false,
): ColumnDef<T>[] {
  if (!layout) return columns;
  const builtins = new Map(columns.map((column) => [column.id, column]));
  const managed = new Set(layout.map(({ id }) => id));
  const shades = resolveColumnColors(layout);
  const arranged = layout.flatMap((item): ColumnDef<T>[] => {
    if (item.hidden) return [];
    const shade = shades.get(item.id);
    const tone = shade && columnPalette[shade];
    if (item.linkedRole && !builtins.has(item.id)) {
      const source = facilityRoleColumn(facilityColumns, item.linkedRole);
      return source
        ? [
            {
              id: item.id,
              header: item.label,
              tone,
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
    const group = groups.find(({ id }) => id === item.groupId)?.name;
    if (!item.builtin) {
      const custom = item.sourceKey
        ? sourceColumn<T>(item, facilityColumns, showSnapshot)
        : customColumn<T>(item);
      return [{ ...custom, group, tone }];
    }
    const column = builtins.get(item.id);
    return column
      ? [{ ...column, header: item.label, hidden: false, group, tone }]
      : [];
  });
  return [...arranged, ...columns.filter(({ id }) => !managed.has(id))];
}

function sourceColumn<
  T extends {
    facilityValues?: CustomValues | null;
    sourceSnapshot?: CustomValues | null;
  },
>(
  column: TableColumn,
  facilityColumns: TableColumn[],
  showSnapshot: boolean,
): ColumnDef<T> {
  return {
    id: column.id,
    header: column.label,
    align: isNumeric(column.type) ? 'right' : 'left',
    cell: ({ facilityValues, sourceSnapshot }) => (
      <span className="block max-w-84 wrap-anywhere whitespace-normal">
        <SourceValueView
          column={column}
          facilityColumns={facilityColumns}
          facilityValues={facilityValues}
          snapshot={showSnapshot ? sourceSnapshot : undefined}
        />
      </span>
    ),
  };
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
