'use client';

import { useEffect, useRef } from 'react';
import { DataTableProps } from './data-table.types';
import { Loader2, Search, ChevronLeft, ChevronRight } from 'lucide-react';

export default function DataTable<T>({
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
  const visibleColumns = columns.filter((column) => !column.hidden);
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

  // Tính toán thông tin phân trang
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

  // Hiển thị tối đa 5 số trang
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

  return (
    <div className="border-border bg-card flex h-full min-h-0 flex-col overflow-hidden rounded-xl border">
      {/* TABLE ROOT */}
      <div className="min-h-0 flex-1 overflow-hidden">
        {/* SCROLL NGANG DÙNG CHUNG CHO HEADER + BODY */}
        <div className="h-full overflow-x-auto overflow-y-hidden">
          {/* TABLE CONTENT */}
          <div className="flex h-full min-h-0 min-w-max flex-col">
            {/* TABLE HEADER */}
            <div className="shrink-0">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-muted/50">
                    {selectable && (
                      <th className="w-12 px-4 py-3 text-center">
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

                    {visibleColumns.map((column, index) => (
                      <th
                        key={index}
                        style={{ width: column.width }}
                        className={`text-muted-foreground px-4 py-3 text-xs font-semibold tracking-wide uppercase ${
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
                              className="w-12 px-4 py-4 text-center"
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

                          {visibleColumns.map((column, index) => (
                            <td
                              key={index}
                              style={{ width: column.width }}
                              className={`text-foreground px-4 py-4 text-sm ${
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
        <div className="border-border bg-card flex shrink-0 flex-col gap-4 border-t px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Thông tin số lượng */}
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
            {/* Chọn số dòng */}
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

            {/* Các nút chuyển trang */}
            <div className="flex items-center gap-1">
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
