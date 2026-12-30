import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { useState } from 'react';
import { Download } from 'lucide-react';
import {
  IncompleteListError,
  loadSchedules,
  type ScheduleFilters,
} from '@/features/inspection/schedule-pages';
import { useToast } from '@/shared/toast/use-toast';

export function ScheduleExport({
  filters,
  isManager,
  disabled,
  className = '',
}: {
  filters: ScheduleFilters;
  isManager: boolean;
  disabled: boolean;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const layout = useTableLayout('schedule');
  const facilityLayout = useTableLayout('facility');
  async function download() {
    if (busy || disabled || layout.loading || layout.error || !layout.data)
      return;
    let generating = false;
    setBusy(true);
    try {
      const rows = await loadSchedules(filters);
      if (!rows.length) {
        toast.info({
          title: 'Không có lịch để xuất',
          message: 'Vui lòng kiểm tra lại bộ lọc.',
        });
        return;
      }
      generating = true;
      const { buildScheduleListExport } =
        await import('@/features/inspection/schedule-list-excel');
      const { downloadExcelWorkbook } =
        await import('@/shared/excel/excel-export');
      await downloadExcelWorkbook(
        buildScheduleListExport(
          rows,
          layout.data ?? [],
          facilityLayout.data ?? [],
          isManager,
        ),
        'lich-kiem-tra-' + filters.from + '_' + filters.to + '.xlsx',
      );
    } catch (error) {
      if (generating || error instanceof IncompleteListError) {
        toast.error({
          title: 'Không thể xuất Excel',
          message:
            error instanceof IncompleteListError
              ? error.message
              : 'Không thể tạo tệp. Vui lòng thử lại.',
        });
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <button
      type="button"
      className={`border-border hover:bg-muted inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium disabled:opacity-50 ${className}`}
      disabled={
        disabled ||
        busy ||
        layout.loading ||
        !layout.data ||
        Boolean(layout.error)
      }
      onClick={download}
    >
      <Download size={16} aria-hidden />
      {busy ? 'Đang xuất…' : 'Xuất Excel'}
    </button>
  );
}
