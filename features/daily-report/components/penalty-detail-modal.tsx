import { useReportPage } from '../hooks/use-report-page';
import { penaltyApi } from '../penalty.api';
import type { PenaltyFilter } from '../types/penalty.types';
import { penaltyDetailColumns } from './penalty-columns';
import { SummaryDetail } from './summary-detail';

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
  const list = useReportPage('penalty-detail', () => filters, penaltyApi.list);

  return (
    <SummaryDetail
      title={title}
      totals={totals}
      onClose={onClose}
      columns={penaltyDetailColumns}
      list={list}
      tableId="penalty-detail"
      getRowId={(row) => row.inspectionId}
      errorMessage="Không tải được danh sách xử phạt."
      emptyMessage="Không có cơ sở bị xử phạt."
    />
  );
}
