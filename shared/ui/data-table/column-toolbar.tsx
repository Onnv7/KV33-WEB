'use client';

import { useState } from 'react';
import { DataTableProps } from './data-table.types';

import { RotateCcw, Settings2, X, GripVertical } from 'lucide-react';

import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';

import { CSS } from '@dnd-kit/utilities';
import type { useTableColumns } from './use-table-columns';
import { ColumnGroupItem } from './column-group-item';
type SortableColumnItemProps = {
  id: string;
  header: string;
  swatch?: string;
  checked: boolean;
  hideable: boolean;
  onToggle: () => void;
};

function SortableColumnItem({
  id,
  header,
  swatch,
  checked,
  hideable,
  onToggle,
}: SortableColumnItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition ?? 'transform 200ms cubic-bezier(0.2, 0, 0, 1)',
    opacity: isDragging ? 0.35 : 1,
    zIndex: isDragging ? 10 : undefined,
    position: 'relative' as const,
    willChange: 'transform',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 rounded-lg border border-transparent px-2 py-2 transition-colors duration-150 ${
        isDragging ? 'bg-card border-primary/30 shadow-lg' : 'hover:bg-muted'
      }`}
    >
      {/* DRAG HANDLE */}
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="text-muted-foreground hover:text-foreground cursor-grab touch-none active:cursor-grabbing"
        title="Kéo để thay đổi vị trí"
        aria-label={`Di chuyển cột ${header}`}
      >
        <GripVertical size={16} />
      </button>

      {swatch && (
        <span
          aria-hidden="true"
          className={`size-2.5 shrink-0 rounded-full ${swatch}`}
        />
      )}

      {/* COLUMN NAME */}
      <span className="text-foreground min-w-0 flex-1 truncate text-sm">
        {header}
      </span>

      {/* VISIBILITY */}
      <input
        type="checkbox"
        checked={checked}
        disabled={!hideable}
        onChange={onToggle}
        className="border-border accent-primary h-4 w-4 cursor-pointer rounded disabled:cursor-not-allowed"
        aria-label={`Hiển thị cột ${header}`}
      />
    </div>
  );
}

/* =========================================================
   DATA TABLE
========================================================= */
export function ColumnToolbar<T>({
  columns,
  model,
}: {
  columns: DataTableProps<T>['columns'];
  model: ReturnType<typeof useTableColumns<T>>;
}) {
  const {
    visibleColumns,
    orderedColumns,
    visibleColumnIds,
    allColumnsVisible,
    handleDragEnd,
    handleToggleColumn,
    handleToggleGroup,
    handleShowAllColumns,
    handleResetColumns,
  } = model;
  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 3,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const sections: { group?: string; columns: typeof orderedColumns }[] = [];
  for (const column of orderedColumns) {
    const section = column.group
      ? sections.find(({ group }) => group === column.group)
      : undefined;
    if (section) section.columns.push(column);
    else sections.push({ group: column.group, columns: [column] });
  }
  const renderColumn = (column: (typeof orderedColumns)[number]) => (
    <SortableColumnItem
      key={column.id}
      id={column.id}
      header={column.header}
      swatch={column.tone?.swatch}
      checked={visibleColumnIds.includes(column.id)}
      hideable={column.hideable !== false}
      onToggle={() => handleToggleColumn(column.id)}
    />
  );
  return (
    <div className="border-border flex shrink-0 items-center justify-between border-b px-4 py-2">
      <div className="text-muted-foreground text-xs">
        Đang hiển thị{' '}
        <span className="text-foreground font-semibold">
          {visibleColumns.length}
        </span>
        /{columns.length} cột
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => setShowColumnMenu((prev) => !prev)}
          className={`border-border hover:bg-muted inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition ${
            showColumnMenu
              ? 'bg-muted text-foreground'
              : 'text-muted-foreground'
          }`}
        >
          <Settings2 size={16} />
          Cột hiển thị
        </button>

        {showColumnMenu && (
          <>
            <div
              className="fixed inset-0 z-30"
              onClick={() => setShowColumnMenu(false)}
            />

            <div className="border-border bg-card absolute top-full right-0 z-40 mt-2 w-72 rounded-xl border p-3 shadow-xl">
              {/* HEADER */}
              <div className="mb-3 flex items-center justify-between">
                <span className="text-foreground text-sm font-semibold">
                  Tùy chỉnh cột
                </span>

                <button
                  type="button"
                  onClick={() => setShowColumnMenu(false)}
                  className="text-muted-foreground hover:bg-muted rounded-md p-1"
                >
                  <X size={16} />
                </button>
              </div>

              {/* ACTIONS */}
              <div className="border-border mb-2 flex items-center justify-between border-b pb-2">
                <button
                  type="button"
                  onClick={handleShowAllColumns}
                  disabled={allColumnsVisible}
                  className="text-primary text-xs font-medium hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Hiện tất cả
                </button>

                <button
                  type="button"
                  onClick={handleResetColumns}
                  className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs"
                >
                  <RotateCcw size={12} />
                  Mặc định
                </button>
              </div>

              {/* DRAG & DROP COLUMN LIST */}
              <div className="max-h-80 overflow-y-auto">
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={sections.flatMap(({ columns }) =>
                      columns.map(({ id }) => id),
                    )}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-1">
                      {sections.map(({ group, columns: members }) =>
                        group ? (
                          <ColumnGroupItem
                            key={`group:${group}`}
                            name={group}
                            checkedCount={
                              members.filter(({ id }) =>
                                visibleColumnIds.includes(id),
                              ).length
                            }
                            totalCount={members.length}
                            onToggle={() =>
                              handleToggleGroup(members.map(({ id }) => id))
                            }
                          >
                            {members.map(renderColumn)}
                          </ColumnGroupItem>
                        ) : (
                          renderColumn(members[0])
                        ),
                      )}
                    </div>
                  </SortableContext>
                </DndContext>
              </div>

              <div className="text-muted-foreground border-border mt-2 border-t pt-2 text-xs">
                Kéo biểu tượng{' '}
                <GripVertical size={12} className="mx-0.5 inline" /> để thay đổi
                thứ tự cột. Tích chọn để ẩn hoặc hiện cột.
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
