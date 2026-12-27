import { arrangeColumns } from '@/features/table-column/arrange-columns';
import { useColumnGroups } from '@/features/table-column/hooks/use-column-groups';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { useReportPage } from '../hooks/use-report-page';
import { outreachApi } from '../outreach.api';
import type { OutreachFilter } from '../types/outreach.types';
import { outreachDetailColumns } from './outreach-columns';
import { SummaryDetail } from './summary-detail';

export function OutreachDetailModal({
  title,
  filters,
  totals,
  onClose,
}: {
  title: string;
  filters: OutreachFilter;
  totals?: { label: string; value: string }[];
  onClose: () => void;
}) {
  const list = useReportPage(
    'outreach-detail',
    () => filters,
    outreachApi.list,
  );
  const layout = useTableLayout('outreach');
  const groups = useColumnGroups('outreach');
  const facilityLayout = useTableLayout('facility');

  return (
    <SummaryDetail
      title={title}
      totals={totals}
      onClose={onClose}
      columns={arrangeColumns(
        outreachDetailColumns,
        layout.data,
        facilityLayout.data,
        groups.data,
      )}
      list={list}
      tableId="outreach-detail"
      getRowId={(row) => row.id}
      errorMessage="Không tải được danh sách tuyên truyền."
      emptyMessage="Không có dữ liệu tuyên truyền."
    />
  );
}
