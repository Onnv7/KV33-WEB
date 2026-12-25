import { useState } from 'react';
import { useResource } from '@/shared/hooks/use-resource';
import type { Pagination, ReportPage } from '../types/report.types';

export function useReportPage<T, F extends object>(
  key: string | null,
  initialFilters: () => F,
  load: (query: F & Pagination) => Promise<ReportPage<T>>,
  enabled?: (filters: F) => boolean,
) {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const resource = useResource(
    key === null || enabled?.(filters) === false
      ? null
      : JSON.stringify([key, filters, page, pageSize]),
    () => load({ ...filters, page, pageSize }),
    {
      onSuccess: (result) => {
        if (
          page > 1 &&
          (result.items.length === 0 || result.totalPages < page)
        ) {
          setPage((current) =>
            current === page
              ? Math.max(1, Math.min(page - 1, result.totalPages))
              : current,
          );
        }
      },
    },
  );

  return {
    ...resource,
    filters,
    changeFilters: (patch: Partial<F>) => {
      setFilters((current) => ({ ...current, ...patch }));
      setPage(1);
    },
    pagination: {
      page,
      pageSize,
      totalItems: resource.data?.totalItems ?? 0,
      onPageChange: setPage,
      onPageSizeChange: (value: number) => {
        setPageSize(value);
        setPage(1);
      },
    },
  };
}
