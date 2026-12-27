'use client';

import { useState } from 'react';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import type { DataTableProps } from './data-table.types';
import {
  personalLayout,
  resolveLayout,
  type PersonalLayout,
} from './personal-layout';

const storageKey = (tableId: string) => `datatable-layout-${tableId}`;

function readLayout(tableId: string): PersonalLayout | null {
  if (typeof window === 'undefined') return null;
  try {
    return personalLayout(
      JSON.parse(localStorage.getItem(storageKey(tableId)) ?? 'null'),
    );
  } catch {
    return null;
  }
}

export function useTableColumns<T>(
  tableId: string,
  columns: DataTableProps<T>['columns'],
) {
  const [stored, setStored] = useState(() => ({
    tableId,
    layout: readLayout(tableId),
  }));
  if (stored.tableId !== tableId)
    setStored({ tableId, layout: readLayout(tableId) });

  const { order, hidden } = resolveLayout(columns, stored.layout);
  const orderedColumns = [...columns].sort(
    (a, b) => order.indexOf(a.id) - order.indexOf(b.id),
  );
  const visibleColumns = orderedColumns.filter(
    ({ id }) => !hidden.includes(id),
  );

  const save = (layout: PersonalLayout | null) => {
    setStored({ tableId, layout });
    try {
      if (layout)
        localStorage.setItem(storageKey(tableId), JSON.stringify(layout));
      else localStorage.removeItem(storageKey(tableId));
    } catch {}
  };
  const change = (next: { order?: string[]; hidden?: string[] }) =>
    save({ order, hidden, ...next, base: columns.map(({ id }) => id) });

  return {
    visibleColumns,
    orderedColumns,
    visibleColumnIds: visibleColumns.map(({ id }) => id),
    allColumnsVisible: visibleColumns.length === columns.length,
    handleDragEnd({ active, over }: DragEndEvent) {
      if (!over || active.id === over.id) return;
      const from = order.indexOf(String(active.id));
      const to = order.indexOf(String(over.id));
      if (from >= 0 && to >= 0) change({ order: arrayMove(order, from, to) });
    },
    handleToggleColumn(columnId: string) {
      const column = columns.find(({ id }) => id === columnId);
      if (!column || column.hideable === false) return;
      change({
        hidden: hidden.includes(columnId)
          ? hidden.filter((id) => id !== columnId)
          : [...hidden, columnId],
      });
    },
    handleToggleGroup(columnIds: string[]) {
      const ids = columns
        .filter(
          ({ id, hideable }) => hideable !== false && columnIds.includes(id),
        )
        .map(({ id }) => id);
      const others = hidden.filter((id) => !ids.includes(id));
      change({
        hidden: ids.some((id) => hidden.includes(id))
          ? others
          : [...others, ...ids],
      });
    },
    handleShowAllColumns: () => change({ hidden: [] }),
    handleResetColumns: () => save(null),
  };
}
