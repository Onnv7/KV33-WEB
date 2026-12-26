import { useEffect, useRef } from 'react';
import { DataTable } from '@/shared/ui/data-table';
import { Modal } from '@/shared/ui/modal';
import { useReportPage } from '../hooks/use-report-page';
import { penaltyApi } from '../penalty.api';
import type { PenaltyFilter } from '../types/penalty.types';
import { penaltyDetailColumns } from './penalty-columns';
import { LoadError } from './report-controls';

export function PenaltyDetailModal({
  title,
  filters,
  totals,
  onClose,
}: {
  title: string;
  filters: PenaltyFilter;
  totals?: { label: string; value: string }[];
  onClose: () => void;
}) {
  const content = useRef<HTMLDivElement>(null);
  const list = useReportPage('penalty-detail', () => filters, penaltyApi.list);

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
          <LoadError retry={list.retry}>
            Không tải được danh sách xử phạt.
          </LoadError>
        ) : (
          <div className="min-h-0 flex-1">
            <DataTable
              tableId="penalty-detail"
              columns={penaltyDetailColumns}
              data={list.data?.items ?? []}
              loading={list.loading}
              getRowId={(row) => row.inspectionId}
              pagination={list.pagination}
              emptyMessage="Không có cơ sở bị xử phạt."
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
