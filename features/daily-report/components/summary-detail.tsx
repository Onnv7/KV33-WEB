import { useEffect, useRef, type ComponentProps } from 'react';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { Modal } from '@/shared/ui/modal';
import { LoadError } from './report-controls';

export function SummaryDetail<T>({
  title,
  columns,
  list,
  tableId,
  getRowId,
  emptyMessage,
  errorMessage,
  totals,
  onClose,
}: {
  title: string;
  columns: ColumnDef<T>[];
  list: {
    data?: { items: T[] };
    loading: boolean;
    error: boolean;
    retry: () => void;
    pagination: ComponentProps<typeof DataTable<T>>['pagination'];
  };
  tableId: string;
  getRowId: (row: T) => string;
  emptyMessage: string;
  errorMessage: string;
  totals?: { label: string; value: string }[];
  onClose: () => void;
}) {
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement;
    content.current?.focus();
    return () => {
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);

  return (
    <Modal open title={title} maxWidth="max-w-5xl" onClose={onClose}>
      <div
        ref={content}
        tabIndex={-1}
        className="flex h-full min-h-0 flex-col gap-3 outline-none"
      >
        {totals?.length ? (
          <p className="text-muted-foreground shrink-0 text-sm">
            {totals.map(({ label, value }) => `${label}: ${value}`).join(' · ')}
          </p>
        ) : null}
        {list.error ? (
          <LoadError retry={list.retry}>{errorMessage}</LoadError>
        ) : (
          <div className="min-h-0 flex-1">
            <DataTable
              tableId={tableId}
              columns={columns}
              data={list.data?.items ?? []}
              loading={list.loading}
              getRowId={getRowId}
              pagination={list.pagination}
              emptyMessage={emptyMessage}
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
