'use client';

import { useRef, useState } from 'react';
import { Copy, FileSpreadsheet } from 'lucide-react';
import type { FacilityFilters } from '@/features/facility/facility.api';
import type { BatchType } from '@/features/batch/types/batch.types';
import { useToast } from '@/shared/toast/use-toast';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import {
  buildFacilityExportRows,
  buildFacilityTsv,
} from '@/features/facility/export/facility-export-data';
import { downloadFacilityExcel } from '@/features/facility/export/facility-export-excel';
import {
  IncompleteFacilityExportError,
  loadFacilityExport,
} from '@/features/facility/export/load-facility-export';

type FacilityExportOptions = {
  scope: 'mine' | 'all';
  batch: BatchType | undefined;
  accountId: string | undefined;
  appliedFilters: FacilityFilters;
  totalItems: number;
};

export function useFacilityExport({
  scope,
  batch,
  accountId,
  appliedFilters,
  totalItems,
}: FacilityExportOptions) {
  const [running, setRunning] = useState(false);
  const busy = useRef(false);
  const toast = useToast();
  const layout = useTableLayout('facility');

  const runExport = async (action: 'copy' | 'excel') => {
    if (busy.current || !batch || !accountId || totalItems === 0) return;
    busy.current = true;
    setRunning(true);
    try {
      const facilities = await loadFacilityExport({
        scope,
        batchId: batch.id,
        accountId,
        appliedFilters,
      });
      try {
        const rows = buildFacilityExportRows(facilities, layout.data);
        if (action === 'copy') {
          await navigator.clipboard.writeText(
            buildFacilityTsv(rows, layout.data),
          );
        } else {
          await downloadFacilityExcel(rows, batch.name, layout.data);
        }
        toast.success({
          title:
            action === 'copy' ? 'Sao chép thành công' : 'Xuất Excel thành công',
          message: `Đã ${action === 'copy' ? 'sao chép' : 'xuất'} ${facilities.length} cơ sở.`,
        });
      } catch {
        toast.warning({
          title:
            action === 'copy' ? 'Không thể sao chép' : 'Không thể xuất Excel',
          message:
            action === 'copy'
              ? 'Vui lòng kiểm tra quyền truy cập bảng nhớ tạm và thử lại.'
              : 'Không thể tạo hoặc tải tệp. Vui lòng thử lại.',
        });
      }
    } catch (error) {
      if (error instanceof IncompleteFacilityExportError) {
        toast.warning({
          title: 'Không thể xuất danh sách',
          message: error.message,
        });
      }
    } finally {
      busy.current = false;
      setRunning(false);
    }
  };

  return {
    disabled: running || !batch || !accountId || totalItems === 0,
    runExport,
  };
}

export function FacilityExportButtons({
  disabled,
  runExport,
}: {
  disabled: boolean;
  runExport: (action: 'copy' | 'excel') => Promise<void>;
}) {
  const className =
    'border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition active:scale-95 disabled:pointer-events-none disabled:opacity-50';
  return (
    <>
      <button
        type="button"
        className={className}
        disabled={disabled}
        onClick={() => void runExport('copy')}
      >
        <Copy size={15} /> Sao chép
      </button>
      <button
        type="button"
        className={className}
        disabled={disabled}
        onClick={() => void runExport('excel')}
      >
        <FileSpreadsheet size={15} /> Xuất Excel
      </button>
    </>
  );
}
