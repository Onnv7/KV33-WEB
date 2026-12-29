import { arrangeColumns } from '@/features/table-column/arrange-columns';
import { useColumnGroups } from '@/features/table-column/hooks/use-column-groups';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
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
  const layout = useTableLayout('penalty');
  const groups = useColumnGroups('penalty');
  const facilityLayout = useTableLayout('facility');

  return (
    <SummaryDetail
      title={title}
      totals={totals}
      onClose={onClose}
      columns={arrangeColumns(
        penaltyDetailColumns,
        layout.data,
        facilityLayout.data,
        groups.data,
        true,
      )}
      list={list}
      tableId="penalty-detail"
      getRowId={(row) => row.inspectionId}
      errorMessage="Không tải được danh sách xử phạt."
      emptyMessage="Không có cơ sở bị xử phạt."
    />
  );
}
