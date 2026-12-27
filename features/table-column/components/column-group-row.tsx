'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { columnTypeInfo } from '../column-types';
import type { ManagedTableColumn } from '../types/table-column.types';

export function ColumnGroupRowContent({
  column,
}: {
  column: ManagedTableColumn;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
      <span className="text-foreground text-sm font-medium wrap-anywhere">
        {column.label}
      </span>
      {column.type && (
        <Badge tone="neutral">{columnTypeInfo[column.type].label}</Badge>
      )}
      {column.hidden && <Badge tone="neutral">Đang ẩn</Badge>}
    </div>
  );
}

export function ColumnGroupRow({
  column,
  disabled,
  droppableDisabled,
}: {
  column: ManagedTableColumn;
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
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform && { ...transform, x: 0 }),
        transition,
      }}
      className={`flex items-center gap-3 px-4 py-2 ${isDragging ? 'opacity-40' : ''}`}
    >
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
      <ColumnGroupRowContent column={column} />
    </li>
  );
}
