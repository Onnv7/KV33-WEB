'use client';

import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';

import { useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { isAxiosError } from 'axios';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import { AppError } from '@/shared/errors/app-error';
import { useToast } from '@/shared/toast/use-toast';
import { penaltyApi } from '../penalty.api';
import type { Penalty, PenaltyFilter } from '../types/penalty.types';
import { secondaryButton } from './report-controls';

export class IncompletePenaltyListError extends Error {
  constructor() {
    super('Danh sách xử phạt chưa đầy đủ. Vui lòng thử xuất lại.');
    this.name = 'IncompletePenaltyListError';
  }
}

async function allPenalties(filters: PenaltyFilter) {
  const rows = new Map<string, Penalty>();
  let totalItems: number | undefined;
  let totalPages = 1;
  let pageSize = 100;

  for (let page = 1; page <= totalPages; page++) {
    const data = await penaltyApi.list({
      ...filters,
      page,
      pageSize,
    });
    if (page === 1) {
      totalItems = data.totalItems;
      totalPages = data.totalPages;
      pageSize = data.pageSize;
    }
    if (
      !Number.isSafeInteger(data.totalItems) ||
      data.totalItems < 0 ||
      !Number.isSafeInteger(pageSize) ||
      pageSize < 1 ||
      data.totalItems !== totalItems ||
      data.totalPages !== totalPages ||
      data.pageSize !== pageSize ||
      data.page !== page ||
      (data.totalItems === 0
        ? totalPages !== 0 && totalPages !== 1
        : totalPages !== Math.ceil(data.totalItems / pageSize)) ||
      data.items.length !==
        Math.min(pageSize, Math.max(0, data.totalItems - rows.size))
    ) {
      throw new IncompletePenaltyListError();
    }
    for (const row of data.items) {
      if (rows.has(row.inspectionId)) throw new IncompletePenaltyListError();
      rows.set(row.inspectionId, row);
    }
  }
  if (rows.size !== totalItems) throw new IncompletePenaltyListError();
  return [...rows.values()];
}

export function PenaltyExport({
  filters,
  layout,
  disabled,
}: {
  filters: PenaltyFilter;
  layout?: TableColumn[];
  disabled?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const toast = useToast();
  const facilityLayout = useTableLayout('facility');

  async function download() {
    if (lock.current || disabled) return;
    lock.current = true;
    setBusy(true);
    try {
      const rows = await allPenalties(filters);
      const { downloadPenaltyWorkbook } = await import('../penalty-excel');
      const summary = await penaltyApi.summary(filters);
      if (!filters.keyword && summary.penalties !== rows.length) {
        throw new IncompletePenaltyListError();
      }
      await downloadPenaltyWorkbook(
        filters,
        rows,
        summary,
        layout,
        facilityLayout.data,
      );
      toast.success({
        title: 'Đã xuất Excel',
        message: `Đã xuất ${rows.length} lượt xử phạt và số liệu tổng hợp.`,
      });
    } catch (error) {
      if (error instanceof IncompletePenaltyListError) {
        toast.error({ title: 'Không thể xuất Excel', message: error.message });
      } else if (!(error instanceof AppError) && !isAxiosError(error)) {
        toast.error({
          title: 'Không thể xuất Excel',
          message: 'Không tạo được tệp Excel. Vui lòng thử lại.',
        });
      }
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={
        disabled || busy || facilityLayout.loading || !!facilityLayout.error
      }
      onClick={() => void download()}
      className={secondaryButton}
    >
      <Download size={16} aria-hidden />
      {busy ? 'Đang xuất…' : 'Xuất Excel'}
    </button>
  );
}
