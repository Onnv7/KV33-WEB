'use client';

import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil, Trash2 } from 'lucide-react';
import { RowAction } from '@/shared/ui/row-action';
import { UNGROUPED_ID, UNGROUPED_TITLE } from '../group-layout';
import type {
  ColumnGroup,
  ColumnShade,
  ManagedTable,
  ManagedTableColumn,
} from '../types/table-column.types';
import { ColumnGroupRow } from './column-group-row';

export const emptyDropId = (containerId: string) => `empty:${containerId}`;

type ContainerProps = {
  table: ManagedTable;
  columns: ManagedTableColumn[];
  shades: Map<string, ColumnShade>;
  disabled: boolean;
  draggingGroup: boolean;
};

export function SortableGroupCard({
  group,
  draggingColumn,
  onRename,
  onDelete,
  ...container
}: ContainerProps & {
  group: ColumnGroup;
  draggingColumn: boolean;
  onRename: () => void;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: group.id,
    data: { type: 'group' },
    disabled: { draggable: container.disabled, droppable: draggingColumn },
  });

  return (
    <section
      ref={setNodeRef}
      aria-label={`Nhóm ${group.name}`}
      style={{
        transform: CSS.Translate.toString(transform && { ...transform, x: 0 }),
        transition,
      }}
      className={`bg-card ${isDragging ? 'opacity-40' : ''}`}
    >
      <header className="border-border bg-muted flex items-center gap-3 border-b px-4 py-1.5">
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          disabled={container.disabled}
          aria-label={`Di chuyển nhóm ${group.name}`}
          title="Kéo để đổi vị trí"
          className="text-muted-foreground hover:text-foreground hover:bg-muted -ml-2 cursor-grab touch-none rounded-md p-1.5 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50"
        >
          <GripVertical size={18} aria-hidden="true" />
        </button>
        <h3 className="text-foreground min-w-0 flex-1 text-sm font-semibold wrap-anywhere">
          {group.name}
        </h3>
        <RowAction
          icon={Pencil}
          label={`Đổi tên nhóm ${group.name}`}
          hint="Đổi tên"
          disabled={container.disabled}
          onClick={onRename}
        />
        <RowAction
          icon={Trash2}
          label={`Xóa nhóm ${group.name}`}
          hint="Xóa"
          tone="danger"
          disabled={container.disabled}
          onClick={onDelete}
        />
      </header>
      <ColumnDropList id={group.id} {...container} />
    </section>
  );
}

export function UngroupedCard(container: ContainerProps) {
  return (
    <section aria-label={UNGROUPED_TITLE} className="bg-card">
      <header className="border-border bg-muted border-b py-3 pr-4 pl-[3.125rem]">
        <h3 className="text-foreground text-sm font-semibold">
          {UNGROUPED_TITLE}
        </h3>
      </header>
      <ColumnDropList id={UNGROUPED_ID} {...container} />
    </section>
  );
}

function ColumnDropList({
  id,
  table,
  columns,
  shades,
  disabled,
  draggingGroup,
}: ContainerProps & { id: string }) {
  return (
    <SortableContext
      items={columns.map((column) => column.id)}
      strategy={id === UNGROUPED_ID ? () => null : verticalListSortingStrategy}
    >
      {columns.length === 0 ? (
        <EmptyDropArea id={id} disabled={draggingGroup} />
      ) : (
        <div role="rowgroup" className="divide-border divide-y">
          {columns.map((column) => (
            <ColumnGroupRow
              key={column.id}
              table={table}
              column={column}
              shade={shades.get(column.id)}
              disabled={disabled}
              droppableDisabled={draggingGroup}
            />
          ))}
        </div>
      )}
    </SortableContext>
  );
}

function EmptyDropArea({ id, disabled }: { id: string; disabled: boolean }) {
  const { setNodeRef, isOver } = useDroppable({
    id: emptyDropId(id),
    data: { type: 'empty', containerId: id },
    disabled,
  });

  return (
    <p
      ref={setNodeRef}
      className={`text-muted-foreground m-3 rounded-lg border border-dashed px-3 py-4 text-center text-sm ${
        isOver ? 'border-primary bg-primary/5' : 'border-border'
      }`}
    >
      Kéo cột vào đây
    </p>
  );
}
