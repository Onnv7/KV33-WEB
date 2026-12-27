'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import type {
  ColumnShade,
  ManagedTable,
  ManagedTableColumn,
} from '../types/table-column.types';
import {
  ColorCell,
  ConstraintCell,
  NameCell,
  RequiredCell,
  TypeCell,
  UsageCell,
  VisibilityCell,
} from './column-table-cells';

export const groupRowLayout =
  'grid grid-cols-[2rem_minmax(12rem,2fr)_3rem_minmax(10rem,1.2fr)_minmax(5.5rem,0.8fr)_minmax(8rem,1fr)_5rem_5rem] items-center gap-x-3 px-4';

export function ColumnGroupRow({
  table,
  column,
  shade,
  disabled,
  droppableDisabled,
}: {
  table: ManagedTable;
  column: ManagedTableColumn;
  shade?: ColumnShade;
  disabled: boolean;
  droppableDisabled: boolean;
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
    id: column.id,
    data: { type: 'column' },
    disabled: { draggable: disabled, droppable: droppableDisabled },
  });

  return (
    <div
      role="row"
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform && { ...transform, x: 0 }),
        transition,
      }}
      className={`${groupRowLayout} hover:bg-muted/40 py-2 ${isDragging ? 'opacity-40' : ''}`}
    >
      <div role="cell">
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          disabled={disabled}
          aria-label={`Di chuyển cột ${column.label}`}
          title="Kéo để đổi vị trí"
          className="text-muted-foreground hover:text-foreground hover:bg-muted -ml-2 cursor-grab touch-none rounded-md p-1.5 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50"
        >
          <GripVertical size={18} aria-hidden="true" />
        </button>
      </div>
      <NameCell column={column} />
      <ColorCell shade={shade} />
      <TypeCell table={table} column={column} />
      <RequiredCell column={column} />
      <ConstraintCell column={column} />
      <UsageCell column={column} />
      <VisibilityCell column={column} />
    </div>
  );
}
