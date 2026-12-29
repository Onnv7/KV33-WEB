'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { DataTableProps } from './data-table.types';

import { Loader2, Search } from 'lucide-react';

import { useTableColumns } from './use-table-columns';
import { ColumnToolbar } from './column-toolbar';
import { TablePagination } from './table-pagination';
import { ColumnHeaderMenu } from './column-header-menu';
import type { ColumnDef } from './data-table.types';

const subscribeMobile = (callback: () => void) => {
  const query = window.matchMedia('(max-width: 639px)');
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
};
const isMobile = () => window.matchMedia('(max-width: 639px)').matches;
const isServer = () => false;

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
  sorting,
  onSortChange,
  selectable = false,
  selectedRowIds = [],
  onSelectionChange,
  canSelectRow,
  mobileCards = true,
}: DataTableProps<T>) {
  const model = useTableColumns(tableId, columns);
  const showCards =
    useSyncExternalStore(subscribeMobile, isMobile, isServer) && mobileCards;
  const { visibleColumns } = model;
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

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected, showCards]);

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div
      className={`border-border bg-card flex min-h-0 flex-col rounded-xl border ${showCards ? '' : 'h-full overflow-hidden'}`}
    >
      <ColumnToolbar columns={columns} model={model} />
      {showCards ? (
        <div className="space-y-3 p-3">
          {(selectable ||
            visibleColumns.some(
              (column) => column.filter || (column.sort && onSortChange),
            )) && (
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {selectable && (
                <label className="flex items-center gap-2">
                  <input
                    ref={selectAllRef}
                    type="checkbox"
                    checked={allSelected}
                    disabled={loading || data.length === 0}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="accent-primary h-4 w-4"
                  />
                  Chọn tất cả
                </label>
              )}
              {visibleColumns.some(
                (column) => column.filter || (column.sort && onSortChange),
              ) && (
                <details className="group w-full">
                  <summary className="border-border text-foreground inline-flex cursor-pointer list-none items-center gap-1.5 rounded-lg border px-3 py-1.5 font-medium">
                    Sắp xếp / Lọc
                  </summary>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    {visibleColumns
                      .filter(
                        (column) =>
                          column.filter || (column.sort && onSortChange),
                      )
                      .map((column) => (
                        <ColumnHeaderMenu
                          key={column.id}
                          header={column.header}
                          filter={column.filter}
                          sort={column.sort}
                          sorting={sorting}
                          onSortChange={onSortChange}
                        />
                      ))}
                  </div>
                </details>
              )}
            </div>
          )}
          {loading || data.length === 0 ? (
            <div className="text-muted-foreground flex flex-col items-center gap-2 py-12 text-sm">
              {loading ? (
                <Loader2 size={24} className="text-primary animate-spin" />
              ) : (
                <Search size={24} />
              )}
              {loading ? 'Đang tải dữ liệu...' : emptyMessage}
            </div>
          ) : (
            data.map((row) => {
              const rowId = getRowId(row);
              const selected = selectedRowIds.includes(rowId);
              const contentColumns = visibleColumns.filter(
                (column) => column.id !== 'actions',
              );
              const actionColumns = visibleColumns.filter(
                (column) => column.id === 'actions',
              );
              const renderCell = (column: ColumnDef<T>) =>
                column.cell
                  ? column.cell(row)
                  : column.accessorKey
                    ? String(row[column.accessorKey] ?? '—')
                    : '—';
              return (
                <div
                  key={rowId}
                  onClick={() => onRowClick?.(row)}
                  onDoubleClick={() => onRowDoubleClick?.(row)}
                  data-selected={selected}
                  className={`border-border rounded-lg border p-3 ${selected ? 'bg-primary/5' : ''} ${onRowClick || onRowDoubleClick ? 'cursor-pointer' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    {selectable && (
                      <input
                        type="checkbox"
                        checked={selected}
                        disabled={loading || !(canSelectRow?.(row) ?? true)}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          handleSelectRow(rowId, e.target.checked)
                        }
                        className="accent-primary mt-1 h-4 w-4 shrink-0 disabled:opacity-40"
                        aria-label={`Chọn cơ sở ${rowId}`}
                      />
                    )}
                    {contentColumns[0] && (
                      <div
                        className={`min-w-0 flex-1 text-sm font-bold ${contentColumns[0].tone?.cell ?? ''}`}
                      >
                        {renderCell(contentColumns[0])}
                      </div>
                    )}
                  </div>
                  <dl className="mt-2 space-y-2">
                    {contentColumns.slice(1).map((column) => (
                      <div
                        key={column.id}
                        className="flex items-start justify-between gap-3"
                      >
                        <dt className="text-muted-foreground shrink-0 text-xs">
                          {column.header}
                        </dt>
                        <dd
                          className={`min-w-0 text-right text-sm break-words ${column.tone?.cell ?? ''}`}
                        >
                          {renderCell(column)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {actionColumns.length > 0 && (
                    <div className="border-border mt-3 flex justify-end gap-2 border-t pt-2">
                      {actionColumns.map((column) => (
                        <div key={column.id}>{renderCell(column)}</div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-auto">
          <table className="w-full min-w-max border-collapse text-left">
            <thead className="sticky top-0 z-10">
              <tr className="bg-muted">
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
                    aria-sort={
                      column.sort && sorting?.sortBy === column.sort.key
                        ? sorting.sortDir === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : undefined
                    }
                    style={{ width: column.width }}
                    className={`${column.tone?.header ?? 'text-muted-foreground'} px-3 py-2 text-xs font-semibold tracking-wide uppercase ${
                      column.align === 'center'
                        ? 'text-center'
                        : column.align === 'right'
                          ? 'text-right'
                          : 'text-left'
                    }`}
                  >
                    {column.filter || (column.sort && onSortChange) ? (
                      <ColumnHeaderMenu
                        header={column.header}
                        filter={column.filter}
                        sort={column.sort}
                        sorting={sorting}
                        onSortChange={onSortChange}
                      />
                    ) : (
                      column.header
                    )}
                  </th>
                ))}
              </tr>
            </thead>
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
                      data-selected={isSelected}
                      className={`group hover:bg-muted/40 transition ${
                        onRowClick || onRowDoubleClick ? 'cursor-pointer' : ''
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
                          className={`text-foreground px-3 py-2 text-sm ${column.tone?.cell ?? ''} ${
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
      )}
      <TablePagination pagination={pagination} loading={loading} />
    </div>
  );
}
