'use client';

import { useEffect, useRef } from 'react';
import { DataTableProps } from './data-table.types';

import { Loader2, Search } from 'lucide-react';

import { useTableColumns } from './use-table-columns';
import { ColumnToolbar } from './column-toolbar';
import { TablePagination } from './table-pagination';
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
  const model = useTableColumns(tableId, columns);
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
  }, [someSelected]);

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="border-border bg-card flex h-full min-h-0 flex-col overflow-hidden rounded-xl border">
      <ColumnToolbar columns={columns} model={model} />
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
      <TablePagination pagination={pagination} loading={loading} />
    </div>
  );
}
