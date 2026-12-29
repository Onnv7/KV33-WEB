'use client';

import { DataTableProps } from './data-table.types';

import { ChevronLeft, ChevronRight } from 'lucide-react';

export function TablePagination({
  pagination,
  loading,
}: Pick<DataTableProps<unknown>, 'pagination' | 'loading'>) {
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

    const endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    return Array.from(
      { length: endPage - startPage + 1 },
      (_, index) => startPage + index,
    );
  };
  return (
    <>
      {pagination && (
        <div className="border-border bg-card hidden shrink-0 flex-col gap-2 border-t px-3 py-2 sm:flex sm:flex-row sm:items-center sm:justify-between">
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
      {pagination && (
        <div className="border-border flex items-center justify-between gap-2 border-t px-3 py-2 sm:hidden">
          <button
            type="button"
            aria-label="Trang trước"
            disabled={pagination.page <= 1 || loading}
            onClick={() => pagination.onPageChange(pagination.page - 1)}
            className="border-border flex h-9 w-9 items-center justify-center rounded-md border disabled:opacity-40"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm">
            Trang {pagination.page}/{Math.max(1, totalPages)}
          </span>
          <button
            type="button"
            aria-label="Trang sau"
            disabled={
              pagination.page >= totalPages || totalPages === 0 || loading
            }
            onClick={() => pagination.onPageChange(pagination.page + 1)}
            className="border-border flex h-9 w-9 items-center justify-center rounded-md border disabled:opacity-40"
          >
            <ChevronRight size={16} />
          </button>
          <select
            aria-label="Số bản ghi mỗi trang"
            value={pagination.pageSize}
            onChange={(e) =>
              pagination.onPageSizeChange(Number(e.target.value))
            }
            className="border-border bg-background h-9 rounded-md border px-2 text-sm"
          >
            {[5, 10, 20, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      )}
    </>
  );
}
