'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { DataTableProps } from './data-table.types';

import {
  Loader2,
  Search,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Settings2,
  X,
  GripVertical,
} from 'lucide-react';

import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
  arrayMove,
} from '@dnd-kit/sortable';

import { CSS } from '@dnd-kit/utilities';

/* =========================================================
   SORTABLE COLUMN ITEM
========================================================= */

type SortableColumnItemProps = {
  id: string;
  header: string;
  checked: boolean;
  hideable: boolean;
  onToggle: () => void;
};

function SortableColumnItem({
  id,
  header,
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

export default function DataTable<T>({
  tableId,
  columns,
  data,
  loading = false,
  getRowId,
  emptyMessage = 'Không có dữ liệu',
  onRowClick,
  onRowDoubleClick,
  pagination,
  selectable = false,
  selectedRowIds = [],
  onSelectionChange,
  canSelectRow,
}: DataTableProps<T>) {
  /* =====================================================
     COLUMN CONFIGURATION
  ===================================================== */

  const visibleStorageKey = `datatable-columns-${tableId}`;
  const orderStorageKey = `datatable-column-order-${tableId}`;

  const [showColumnMenu, setShowColumnMenu] = useState(false);

  const [visibleColumnIds, setVisibleColumnIds] = useState<string[]>([]);

  const [columnOrder, setColumnOrder] = useState<string[]>([]);

  // Chỉ sử dụng cấu hình sau khi đã đọc localStorage của đúng bảng.
  const [loadedTableId, setLoadedTableId] = useState<string | null>(null);

  const columnIds = useMemo(
    () => columns.map((column) => column.id),
    // Chỉ phụ thuộc vào danh sách ID, không phụ thuộc object columns
    // vì columns có thể được tạo lại sau mỗi lần render.
    [columns.map((column) => column.id).join('|')],
  );

  const columnIdsKey = columnIds.join('|');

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

  // Đọc cấu hình riêng theo tableId.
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

          // Các cột không được phép ẩn luôn phải hiển thị.
          nextVisibleIds = [
            ...new Set([...nextVisibleIds, ...requiredColumnIds]),
          ];
        }
      }

      if (savedOrder) {
        const parsed = JSON.parse(savedOrder);

        if (Array.isArray(parsed)) {
          const validSavedOrder = parsed.filter(
            (id): id is string =>
              typeof id === 'string' && columnIds.includes(id),
          );

          // Giữ thứ tự đã lưu, bổ sung các cột mới nếu có.
          nextOrder = [
            ...validSavedOrder,
            ...columnIds.filter((id) => !validSavedOrder.includes(id)),
          ];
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

  // Đồng bộ khi danh sách cột được thay đổi trong code.
  useEffect(() => {
    if (loadedTableId !== tableId) return;

    setColumnOrder((prev) => {
      const validIds = prev.filter((id) => columnIds.includes(id));

      const next = [
        ...validIds,
        ...columnIds.filter((id) => !validIds.includes(id)),
      ];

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

  // Lưu cấu hình sau khi đã tải cấu hình đúng bảng.
  useEffect(() => {
    if (loadedTableId !== tableId) return;

    try {
      localStorage.setItem(visibleStorageKey, JSON.stringify(visibleColumnIds));

      localStorage.setItem(orderStorageKey, JSON.stringify(columnOrder));
    } catch {
      // Không làm ảnh hưởng hoạt động của bảng nếu storage bị lỗi.
    }
  }, [tableId, loadedTableId, visibleColumnIds, columnOrder]);

  // Sắp xếp các cột theo thứ tự đã lưu.
  const orderedColumns = useMemo(() => {
    return [...columns].sort(
      (a, b) => columnOrder.indexOf(a.id) - columnOrder.indexOf(b.id),
    );
  }, [columns, columnOrder]);

  // Chỉ hiển thị những cột được bật.
  const visibleColumns = orderedColumns.filter((column) =>
    visibleColumnIds.includes(column.id),
  );

  const hideableColumns = columns.filter((column) => column.hideable !== false);

  const allColumnsVisible = hideableColumns.every((column) =>
    visibleColumnIds.includes(column.id),
  );

  /* =====================================================
     DRAG & DROP
  ===================================================== */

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

  /* =====================================================
     ROW SELECTION
  ===================================================== */

  const selectAllRef = useRef<HTMLInputElement>(null);

  const selectableRows = data.filter((row) => canSelectRow?.(row) ?? true);

  const selectableRowIds = selectableRows.map(getRowId);

  const selectedOnPage = selectableRowIds.filter((id) =>
    selectedRowIds.includes(id),
  );

  const allSelected =
    selectableRowIds.length > 0 &&
    selectedOnPage.length === selectableRowIds.length;

  const someSelected =
    selectedOnPage.length > 0 &&
    selectedOnPage.length < selectableRowIds.length;

  const handleSelectAll = (checked: boolean) => {
    if (!onSelectionChange) return;

    if (checked) {
      onSelectionChange([...new Set([...selectedRowIds, ...selectableRowIds])]);
    } else {
      onSelectionChange(
        selectedRowIds.filter((id) => !selectableRowIds.includes(id)),
      );
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    if (!onSelectionChange) return;

    if (checked) {
      onSelectionChange([...new Set([...selectedRowIds, id])]);
    } else {
      onSelectionChange(selectedRowIds.filter((item) => item !== id));
    }
  };

  /* =====================================================
     PAGINATION
  ===================================================== */

  const totalPages = pagination
    ? Math.ceil(pagination.totalItems / pagination.pageSize)
    : 0;

  const startItem =
    pagination && pagination.totalItems > 0
      ? (pagination.page - 1) * pagination.pageSize + 1
      : 0;

  const endItem = pagination
    ? Math.min(pagination.page * pagination.pageSize, pagination.totalItems)
    : 0;

  const getPageNumbers = () => {
    if (!pagination || totalPages === 0) return [];

    const { page } = pagination;
    const maxVisible = 5;

    let startPage = Math.max(1, page - Math.floor(maxVisible / 2));

    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    return Array.from(
      { length: endPage - startPage + 1 },
      (_, index) => startPage + index,
    );
  };

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="border-border bg-card flex h-full min-h-0 flex-col overflow-hidden rounded-xl border">
      {/* COLUMN VISIBILITY TOOLBAR */}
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
                      items={orderedColumns.map((column) => column.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="space-y-1">
                        {orderedColumns.map((column) => {
                          const isVisible = visibleColumnIds.includes(
                            column.id,
                          );

                          return (
                            <SortableColumnItem
                              key={column.id}
                              id={column.id}
                              header={column.header}
                              checked={isVisible}
                              hideable={column.hideable !== false}
                              onToggle={() => handleToggleColumn(column.id)}
                            />
                          );
                        })}
                      </div>
                    </SortableContext>
                  </DndContext>
                </div>

                <div className="text-muted-foreground border-border mt-2 border-t pt-2 text-xs">
                  Kéo biểu tượng{' '}
                  <GripVertical size={12} className="mx-0.5 inline" /> để thay
                  đổi thứ tự cột. Tích chọn để ẩn hoặc hiện cột.
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* TABLE ROOT */}
      <div className="min-h-0 flex-1 overflow-hidden">
        <div className="h-full overflow-x-auto overflow-y-hidden">
          <div className="flex h-full min-h-0 min-w-max flex-col">
            {/* TABLE HEADER */}
            <div className="shrink-0">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-muted/50">
                    {selectable && (
                      <th className="w-12 px-3 py-2 text-center">
                        <input
                          ref={selectAllRef}
                          type="checkbox"
                          checked={allSelected}
                          disabled={loading || data.length === 0}
                          onChange={(e) => handleSelectAll(e.target.checked)}
                          onClick={(e) => e.stopPropagation()}
                          className="border-border accent-primary h-4 w-4 cursor-pointer rounded"
                          aria-label="Chọn tất cả cơ sở trên trang"
                        />
                      </th>
                    )}

                    {visibleColumns.map((column) => (
                      <th
                        key={column.id}
                        style={{ width: column.width }}
                        className={`text-muted-foreground px-3 py-2 text-xs font-semibold tracking-wide uppercase ${
                          column.align === 'center'
                            ? 'text-center'
                            : column.align === 'right'
                              ? 'text-right'
                              : 'text-left'
                        }`}
                      >
                        {column.header}
                      </th>
                    ))}
                  </tr>
                </thead>
              </table>
            </div>

            {/* TABLE BODY */}
            <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
              <table className="w-full border-collapse text-left">
                <tbody className="divide-border divide-y">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={visibleColumns.length + (selectable ? 1 : 0)}
                        className="py-16 text-center"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <Loader2
                            size={24}
                            className="text-primary animate-spin"
                          />
                          <span className="text-muted-foreground text-sm">
                            Đang tải dữ liệu...
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : data.length === 0 ? (
                    <tr>
                      <td
                        colSpan={visibleColumns.length + (selectable ? 1 : 0)}
                        className="py-16 text-center"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <Search size={24} className="text-muted-foreground" />
                          <span className="text-muted-foreground text-sm">
                            {emptyMessage}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    data.map((row) => {
                      const canSelect = canSelectRow?.(row) ?? true;

                      const rowId = getRowId(row);
                      const isSelected = selectedRowIds.includes(rowId);

                      return (
                        <tr
                          key={rowId}
                          onClick={() => onRowClick?.(row)}
                          onDoubleClick={() => onRowDoubleClick?.(row)}
                          className={`hover:bg-muted/40 transition ${
                            onRowClick || onRowDoubleClick
                              ? 'cursor-pointer'
                              : ''
                          } ${isSelected ? 'bg-primary/5' : ''}`}
                        >
                          {selectable && (
                            <td
                              className="w-12 px-3 py-2 text-center"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                disabled={loading || !canSelect}
                                onChange={(e) =>
                                  handleSelectRow(rowId, e.target.checked)
                                }
                                className="border-border accent-primary h-4 w-4 cursor-pointer rounded disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label={`Chọn cơ sở ${rowId}`}
                              />
                            </td>
                          )}

                          {visibleColumns.map((column) => (
                            <td
                              key={column.id}
                              style={{ width: column.width }}
                              className={`text-foreground px-3 py-2 text-sm ${
                                column.align === 'center'
                                  ? 'text-center'
                                  : column.align === 'right'
                                    ? 'text-right'
                                    : 'text-left'
                              }`}
                            >
                              {column.cell
                                ? column.cell(row)
                                : column.accessorKey
                                  ? String(row[column.accessorKey] ?? '—')
                                  : '—'}
                            </td>
                          ))}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* PAGINATION */}
      {pagination && (
        <div className="border-border bg-card flex shrink-0 flex-col gap-2 border-t px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
          {/* INFORMATION */}
          <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
            <span>Hiển thị</span>
            <span className="text-foreground font-medium">
              {startItem}–{endItem}
            </span>
            <span>trong tổng số</span>
            <span className="text-foreground font-medium">
              {pagination.totalItems}
            </span>
            <span>bản ghi</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* PAGE SIZE */}
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground text-sm whitespace-nowrap">
                Hiển thị
              </span>

              <select
                value={pagination.pageSize}
                onChange={(e) =>
                  pagination.onPageSizeChange(Number(e.target.value))
                }
                className="border-border bg-background text-foreground focus:border-primary h-9 rounded-md border px-2 text-sm outline-none"
              >
                {[5, 10, 20, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>

            {/* PAGE BUTTONS */}
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                disabled={pagination.page <= 1 || loading}
                onClick={() => pagination.onPageChange(pagination.page - 1)}
                className="border-border text-muted-foreground hover:bg-muted flex h-9 w-9 items-center justify-center rounded-md border transition disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Trang trước"
              >
                <ChevronLeft size={16} />
              </button>

              {getPageNumbers().map((page) => (
                <button
                  key={page}
                  type="button"
                  disabled={loading}
                  onClick={() => pagination.onPageChange(page)}
                  className={`h-9 min-w-9 rounded-md border px-2 text-sm font-medium transition ${
                    pagination.page === page
                      ? 'border-primary bg-primary text-white'
                      : 'border-border text-foreground hover:bg-muted'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                disabled={
                  pagination.page >= totalPages || totalPages === 0 || loading
                }
                onClick={() => pagination.onPageChange(pagination.page + 1)}
                className="border-border text-muted-foreground hover:bg-muted flex h-9 w-9 items-center justify-center rounded-md border transition disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Trang sau"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
