import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { isAxiosError } from 'axios';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import { AppError } from '@/shared/errors/app-error';
import { useToast } from '@/shared/toast/use-toast';
import { IncompleteReportListError, reportService } from '../report.service';
import type { ReportFilter } from '../types/report.types';
import { secondaryButton } from './report-controls';

export function ReportExport({
  filters,
  layout,
  disabled,
}: {
  filters: ReportFilter;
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
      const rows = await reportService.allReports(filters);
      const headerFilters = Object.fromEntries(
        Object.entries(filters.headerFilters ?? {}).filter(
          ([key]) => !['penalty', 'postponed', 'facilityStatus'].includes(key),
        ),
      );
      const reportOnlyFilters =
        Object.entries(filters.headerFilters ?? {}).some(
          ([key, values]) =>
            ['penalty', 'postponed', 'facilityStatus'].includes(key) &&
            values.length,
        ) || Object.values(filters.textFilters ?? {}).some(Boolean);
      const summary = await reportService.summary({
        ...filters,
        sortBy: undefined,
        sortDir: undefined,
        textFilters: undefined,
        headerFilters,
      });
      if (
        !reportOnlyFilters &&
        !filters.onlyLate &&
        !filters.keyword &&
        summary.visits !== rows.length
      ) {
        throw new IncompleteReportListError();
      }
      const { downloadReportWorkbook } = await import('../report-excel');
      await downloadReportWorkbook(
        filters,
        rows,
        summary,
        layout,
        facilityLayout.data,
      );
      toast.success({
        title: 'Đã xuất Excel',
        message: reportOnlyFilters
          ? `Đã xuất ${rows.length} báo cáo. Bộ lọc này không hỗ trợ trang tổng hợp.`
          : `Đã xuất ${rows.length} báo cáo và số liệu tổng hợp.`,
      });
    } catch (error) {
      if (error instanceof IncompleteReportListError) {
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
