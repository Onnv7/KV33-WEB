import { useState } from 'react';
import { Download } from 'lucide-react';
import {
  IncompleteListError,
  loadSchedules,
  type ScheduleFilters,
} from '@/lib/features/inspection/schedule-pages';
import { useToast } from '@/lib/hooks/useContext/toast/use-toast';

export function ScheduleExport({
  filters,
  disabled,
}: {
  filters: ScheduleFilters;
  disabled: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  async function download() {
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
      const { buildScheduleExport } =
        await import('@/lib/features/inspection/schedule-excel');
      const { downloadExcelWorkbook } =
        await import('@/lib/features/excel/excel-export');
      await downloadExcelWorkbook(
        buildScheduleExport(rows),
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
      className="border-border hover:bg-muted inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium disabled:opacity-50"
      disabled={disabled || busy}
      onClick={download}
    >
      <Download size={16} aria-hidden />
      {busy ? 'Đang xuất…' : 'Xuất Excel'}
    </button>
  );
}
