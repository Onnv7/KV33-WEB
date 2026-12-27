'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import type { ReactNode } from 'react';

export function SortableColumnRow({
  id,
  label,
  disabled,
  layout,
  details,
  children,
}: {
  id: string;
  label: string;
  disabled: boolean;
  layout: string;
  details: ReactNode;
  children: ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform && { ...transform, x: 0 }),
        transition,
      }}
      className={`bg-card ${
        isDragging ? 'ring-primary/40 relative z-10 shadow-lg ring-1' : ''
      }`}
    >
      <div role="row" className={`${layout} hover:bg-muted/40 py-2.5`}>
        <div role="cell">
          <button
            ref={setActivatorNodeRef}
            type="button"
            {...attributes}
            {...listeners}
            disabled={disabled}
            aria-label={`Di chuyển cột ${label}`}
            title="Kéo để đổi vị trí"
            className="text-muted-foreground hover:text-foreground hover:bg-muted -ml-2 cursor-grab touch-none rounded-md p-1.5 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50"
          >
            <GripVertical size={18} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
      {details && (
        <div className="border-border border-t px-4 py-3">{details}</div>
      )}
    </div>
  );
}
