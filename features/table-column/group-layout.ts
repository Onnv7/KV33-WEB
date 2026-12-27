import type {
  ColumnGroup,
  ColumnGroupLayout,
  ManagedTableColumn,
  TableColumn,
} from './types/table-column.types';

export const UNGROUPED_ID = 'ungrouped';
export const UNGROUPED_TITLE = 'Thông tin bổ sung';

export function columnSections(columns: TableColumn[], groups: ColumnGroup[]) {
  const known = new Set(groups.map(({ id }) => id));
  return [
    ...groups.map(({ id, name }) => ({
      id,
      title: name,
      columns: columns.filter((column) => column.groupId === id),
    })),
    {
      id: UNGROUPED_ID,
      title: UNGROUPED_TITLE,
      columns: columns.filter(({ groupId }) => !groupId || !known.has(groupId)),
    },
  ].filter((section) => section.columns.length > 0);
}

export function groupContainers(
  groups: ColumnGroup[],
  columns: ManagedTableColumn[],
): ColumnGroupLayout[] {
  const custom = columns.filter((column) => !column.builtin);
  const known = new Set(groups.map(({ id }) => id));
  const idsOf = (matches: (groupId: string | null) => boolean) =>
    custom.filter(({ groupId }) => matches(groupId)).map(({ id }) => id);
  return [
    ...groups.map(({ id }) => ({
      id,
      columnIds: idsOf((groupId) => groupId === id),
    })),
    {
      id: UNGROUPED_ID,
      columnIds: idsOf((groupId) => !groupId || !known.has(groupId)),
    },
  ];
}

export function applyContainers(
  columns: ManagedTableColumn[],
  containers: ColumnGroupLayout[],
): ManagedTableColumn[] {
  const byId = new Map(columns.map((column) => [column.id, column]));
  const groupOf = new Map<string, string>();
  const queues = new Map<string, ManagedTableColumn[]>();
  for (const { id, columnIds } of containers) {
    if (id === UNGROUPED_ID) continue;
    columnIds.forEach((columnId) => groupOf.set(columnId, id));
    queues.set(
      id,
      columnIds.flatMap((columnId) => byId.get(columnId) ?? []),
    );
  }
  return columns.map((column) => {
    if (column.builtin) return column;
    const groupId = groupOf.get(column.id);
    const next = groupId ? queues.get(groupId)?.shift() : undefined;
    return next && groupId
      ? { ...next, groupId }
      : { ...column, groupId: null };
  });
}
