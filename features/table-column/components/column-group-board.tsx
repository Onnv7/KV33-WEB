'use client';

import {
  closestCenter,
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type Over,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useEffect, useRef, useState } from 'react';
import { resolveColumnColors } from '../column-colors';
import { groupContainers, UNGROUPED_ID } from '../group-layout';
import type {
  ColumnGroup,
  ColumnGroupLayout,
  ManagedTable,
  ManagedTableColumn,
} from '../types/table-column.types';
import { SortableGroupCard, UngroupedCard } from './column-group-card';
import { groupRowLayout } from './column-group-row';
import { ColumnTableHeader } from './column-table-cells';

const groupColumnTitles = [
  'Tên cột',
  'Màu',
  'Kiểu dữ liệu',
  'Bắt buộc',
  'Ràng buộc khác',
  'Dữ liệu',
  'Hiển thị',
];

const savedPart = (containers: ColumnGroupLayout[]) =>
  JSON.stringify(containers.filter(({ id }) => id !== UNGROUPED_ID));

function containerOf(containers: ColumnGroupLayout[], over: Over) {
  const emptyId = over.data.current?.containerId;
  return containers.find(
    ({ id, columnIds }) =>
      id === emptyId || columnIds.includes(String(over.id)),
  );
}

export function ColumnGroupBoard({
  table,
  groups,
  columns,
  disabled,
  onArrange,
  onRename,
  onDelete,
}: {
  table: ManagedTable;
  groups: ColumnGroup[];
  columns: ManagedTableColumn[];
  disabled: boolean;
  onArrange: (containers: ColumnGroupLayout[]) => void;
  onRename: (group: ColumnGroup) => void;
  onDelete: (group: ColumnGroup) => void;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ColumnGroupLayout[] | null>(null);
  const justMoved = useRef(false);
  const saved = groupContainers(groups, columns);
  const containers = draft ?? saved;
  const byId = new Map(columns.map((column) => [column.id, column]));
  const shades = resolveColumnColors(columns);
  const activeGroup = groups.find(({ id }) => id === activeId);
  const activeColumn = activeId ? byId.get(activeId) : undefined;
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      justMoved.current = false;
    });
    return () => cancelAnimationFrame(frame);
  }, [draft]);

  const detectCollisions: CollisionDetection = (args) => {
    if (args.active.data.current?.type === 'group') return closestCenter(args);
    if (justMoved.current) return [{ id: args.active.id }];
    const within = pointerWithin(args);
    return within.length ? within : closestCorners(args);
  };

  function columnsOf(containerId: string) {
    const ids = containers.find(({ id }) => id === containerId)?.columnIds;
    return (ids ?? []).flatMap((id) => byId.get(id) ?? []);
  }

  function reset() {
    setActiveId(null);
    setDraft(null);
  }

  function handleDragStart({ active }: DragStartEvent) {
    setActiveId(String(active.id));
  }

  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over || active.data.current?.type !== 'column') return;
    const columnId = String(active.id);
    const from = containers.find(({ columnIds }) =>
      columnIds.includes(columnId),
    );
    const to = containerOf(containers, over);
    if (!from || !to || from.id === to.id) return;
    const overIndex = to.columnIds.indexOf(String(over.id));
    const top = active.rect.current.translated?.top ?? 0;
    const below = top > over.rect.top + over.rect.height / 2;
    const index = overIndex < 0 ? to.columnIds.length : overIndex + +below;
    justMoved.current = true;
    setDraft(
      containers.map((container) => {
        if (container.id === from.id)
          return {
            ...container,
            columnIds: container.columnIds.filter((id) => id !== columnId),
          };
        if (container.id === to.id)
          return {
            ...container,
            columnIds: container.columnIds.toSpliced(index, 0, columnId),
          };
        return container;
      }),
    );
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    reset();
    if (!over) return;
    let next = containers;
    if (active.data.current?.type === 'group') {
      const from = containers.findIndex(({ id }) => id === active.id);
      const to = containers.findIndex(({ id }) => id === over.id);
      if (from >= 0 && to >= 0) next = arrayMove(containers, from, to);
    } else {
      next = containers.map((container) => {
        const from = container.columnIds.indexOf(String(active.id));
        const to = container.columnIds.indexOf(String(over.id));
        return from < 0 || to < 0
          ? container
          : {
              ...container,
              columnIds: arrayMove(container.columnIds, from, to),
            };
      });
    }
    if (savedPart(next) !== savedPart(saved)) onArrange(next);
  }

  const orderedGroups = containers.flatMap(
    ({ id }) => groups.find((group) => group.id === id) ?? [],
  );
  const draggingGroup = Boolean(activeGroup);

  return (
    <DndContext
      id={`column-groups-${table}`}
      sensors={sensors}
      collisionDetection={detectCollisions}
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={reset}
    >
      <div className="border-border bg-card overflow-x-auto rounded-xl border">
        <div
          role="table"
          aria-label="Các cột theo nhóm"
          className="divide-border min-w-[64rem] divide-y"
        >
          <ColumnTableHeader
            layout={groupRowLayout}
            titles={groupColumnTitles}
          />
          <SortableContext
            items={orderedGroups.map(({ id }) => id)}
            strategy={verticalListSortingStrategy}
          >
            {orderedGroups.map((group) => (
              <SortableGroupCard
                key={group.id}
                table={table}
                group={group}
                columns={columnsOf(group.id)}
                shades={shades}
                disabled={disabled}
                draggingGroup={draggingGroup}
                draggingColumn={Boolean(activeColumn)}
                onRename={() => onRename(group)}
                onDelete={() => onDelete(group)}
              />
            ))}
          </SortableContext>
          <UngroupedCard
            table={table}
            columns={columnsOf(UNGROUPED_ID)}
            shades={shades}
            disabled={disabled}
            draggingGroup={draggingGroup}
          />
        </div>
      </div>
      <DragOverlay>
        {(activeColumn || activeGroup) && (
          <div className="border-primary/40 bg-card flex items-center rounded-lg border px-4 py-2 shadow-lg">
            <span className="text-foreground text-sm font-semibold">
              {activeColumn?.label ?? activeGroup?.name}
            </span>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
