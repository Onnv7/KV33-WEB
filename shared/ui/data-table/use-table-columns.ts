'use client';

/* eslint-disable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect --
   Column settings load after mount and reconcile only when the table or column IDs change. */

import { useEffect, useMemo, useState } from 'react';
import { DataTableProps } from './data-table.types';

import { type DragEndEvent } from '@dnd-kit/core';

import { arrayMove } from '@dnd-kit/sortable';

function mergeColumnOrder(savedOrder: string[], columnIds: string[]) {
  const order = savedOrder.filter((id) => columnIds.includes(id));
  columnIds.forEach((id, index) => {
    if (order.includes(id)) return;
    const previous = index === 0 ? -1 : order.indexOf(columnIds[index - 1]);
    order.splice(previous + 1, 0, id);
  });
  return order;
}

export function useTableColumns<T>(
  tableId: string,
  columns: DataTableProps<T>['columns'],
) {
  const visibleStorageKey = `datatable-columns-${tableId}`;
  const orderStorageKey = `datatable-column-order-${tableId}`;

  const [visibleColumnIds, setVisibleColumnIds] = useState<string[]>([]);

  const [columnOrder, setColumnOrder] = useState<string[]>([]);

  const [loadedTableId, setLoadedTableId] = useState<string | null>(null);

  const columnIdsKey = columns.map((column) => column.id).join('|');
  const columnIds = useMemo(
    () => columns.map((column) => column.id),
    [columnIdsKey],
  );

  const defaultVisibleIds = useMemo(
    () => columns.filter((column) => !column.hidden).map((column) => column.id),
    [columnIdsKey],
  );

  const requiredColumnIds = useMemo(
    () =>
      columns
        .filter((column) => column.hideable === false)
        .map((column) => column.id),
    [columnIdsKey],
  );

  useEffect(() => {
    try {
      const savedVisible = localStorage.getItem(visibleStorageKey);
      const savedOrder = localStorage.getItem(orderStorageKey);

      let nextVisibleIds = defaultVisibleIds;
      let nextOrder = columnIds;

      if (savedVisible) {
        const parsed = JSON.parse(savedVisible);

        if (Array.isArray(parsed)) {
          nextVisibleIds = parsed.filter(
            (id): id is string =>
              typeof id === 'string' && columnIds.includes(id),
          );

          nextVisibleIds = [
            ...new Set([...nextVisibleIds, ...requiredColumnIds]),
          ];
        }
      }

      if (savedOrder) {
        const parsed = JSON.parse(savedOrder);

        if (Array.isArray(parsed)) {
          nextOrder = mergeColumnOrder(
            parsed.filter((id): id is string => typeof id === 'string'),
            columnIds,
          );
        }
      }

      setVisibleColumnIds(nextVisibleIds);
      setColumnOrder(nextOrder);
      setLoadedTableId(tableId);
    } catch {
      setVisibleColumnIds(defaultVisibleIds);
      setColumnOrder(columnIds);
      setLoadedTableId(tableId);
    }
  }, [tableId]);

  useEffect(() => {
    if (loadedTableId !== tableId) return;

    setColumnOrder((prev) => {
      const next = mergeColumnOrder(prev, columnIds);

      return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
    });

    setVisibleColumnIds((prev) => {
      const validIds = prev.filter((id) => columnIds.includes(id));

      const newDefaultIds = defaultVisibleIds.filter(
        (id) => !prev.includes(id),
      );

      const next = [
        ...new Set([...validIds, ...newDefaultIds, ...requiredColumnIds]),
      ];

      return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
    });
  }, [tableId, loadedTableId, columnIdsKey]);

  useEffect(() => {
    if (loadedTableId !== tableId) return;

    try {
      localStorage.setItem(visibleStorageKey, JSON.stringify(visibleColumnIds));

      localStorage.setItem(orderStorageKey, JSON.stringify(columnOrder));
    } catch {}
  }, [tableId, loadedTableId, visibleColumnIds, columnOrder]);

  const orderedColumns = useMemo(() => {
    return [...columns].sort(
      (a, b) => columnOrder.indexOf(a.id) - columnOrder.indexOf(b.id),
    );
  }, [columns, columnOrder]);

  const visibleColumns = orderedColumns.filter((column) =>
    visibleColumnIds.includes(column.id),
  );

  const hideableColumns = columns.filter((column) => column.hideable !== false);

  const allColumnsVisible = hideableColumns.every((column) =>
    visibleColumnIds.includes(column.id),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    setColumnOrder((prev) => {
      const oldIndex = prev.indexOf(String(active.id));
      const newIndex = prev.indexOf(String(over.id));

      if (oldIndex === -1 || newIndex === -1) return prev;

      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  /* =====================================================
     COLUMN ACTIONS
  ===================================================== */

  const handleToggleColumn = (columnId: string) => {
    const column = columns.find((item) => item.id === columnId);

    if (!column || column.hideable === false) return;

    setVisibleColumnIds((prev) =>
      prev.includes(columnId)
        ? prev.filter((id) => id !== columnId)
        : [...prev, columnId],
    );
  };

  const handleShowAllColumns = () => {
    setVisibleColumnIds(columnIds);
  };

  const handleResetColumns = () => {
    setVisibleColumnIds(defaultVisibleIds);
    setColumnOrder(columnIds);
  };

  return {
    visibleColumns,
    orderedColumns,
    visibleColumnIds,
    allColumnsVisible,
    handleDragEnd,
    handleToggleColumn,
    handleShowAllColumns,
    handleResetColumns,
  };
}
