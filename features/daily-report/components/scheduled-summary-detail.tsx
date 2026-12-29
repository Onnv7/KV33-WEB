import { useReportPage } from '../hooks/use-report-page';
import { reportService } from '../report.service';
import type { ScheduleFilter } from '../types/report.types';
import { pendingColumns } from './pending-list';
import { SummaryDetail } from './summary-detail';

export function ScheduledSummaryDetail({
  title,
  filters,
  onClose,
}: {
  title: string;
  filters: ScheduleFilter;
  onClose: () => void;
}) {
  const list = useReportPage(
    'scheduled-summary-detail',
    () => filters,
    reportService.pending,
  );

  return (
    <SummaryDetail
      title={title}
      columns={pendingColumns()}
      list={list}
      tableId="scheduled-summary-detail"
      getRowId={(row) => row.id}
      emptyMessage="Không có lượt kiểm tra."
      errorMessage="Không tải được danh sách kiểm tra."
      onClose={onClose}
    />
  );
}
