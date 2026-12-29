import { FacilityRoleValues } from '@/features/facility/components/facility-role-values';
import { arrangeColumns } from '@/features/table-column/arrange-columns';
import { useColumnGroups } from '@/features/table-column/hooks/use-column-groups';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { FacilityStatusBadge } from '@/features/facility/components/facility-status-badge';
import { Badge } from '@/shared/ui/badge';
import type { ColumnDef } from '@/shared/ui/data-table';
import { reportDate } from '../date-ranges';
import { useReportPage } from '../hooks/use-report-page';
import { reportService } from '../report.service';
import { reportText, withReportStatus, yesNo } from '../report-values';
import type { Report, ReportFilter } from '../types/report.types';
import { SummaryDetail } from './summary-detail';

function detailColumns(): ColumnDef<Report>[] {
  return [
    {
      id: 'facility',
      header: 'Cơ sở',
      width: '17rem',
      cell: ({ facility, facilityValues }) => {
        return (
          <div className="space-y-1 whitespace-normal">
            <p className="font-medium">{reportText(facility.name)}</p>
            <p className="text-muted-foreground">
              {reportText(facility.address)}
            </p>
            <FacilityRoleValues values={facilityValues} />
          </div>
        );
      },
    },
    {
      id: 'officer',
      header: 'Cán bộ / ngày báo cáo',
      cell: (row) => (
        <>
          <p>{reportText(row.officerName)}</p>
          <p className="text-muted-foreground tabular-nums">
            {reportDate(row.reportedOn)}
          </p>
        </>
      ),
    },
    {
      id: 'type',
      header: 'Loại kiểm tra',
      cell: (row) => reportText(row.type.name),
    },
    {
      id: 'status',
      header: 'Trạng thái cơ sở',
      cell: (row) => <FacilityStatusBadge status={row.facilityStatus} />,
    },
    {
      id: 'penalty',
      header: 'Xử phạt',
      cell: (row) => (
        <Badge tone={row.hasPenalty ? 'amber' : 'neutral'}>
          {yesNo(row.hasPenalty)}
        </Badge>
      ),
    },
  ];
}

export function ReportSummaryDetail({
  title,
  filters,
  empty,
  onClose,
}: {
  title: string;
  filters: ReportFilter;
  empty?: boolean;
  onClose: () => void;
}) {
  const layout = useTableLayout('report');
  const groups = useColumnGroups('report');
  const facilityLayout = useTableLayout('facility');
  const list = useReportPage(
    empty ? null : 'report-summary-detail',
    () => filters,
    reportService.list,
  );

  return (
    <SummaryDetail
      title={title}
      onClose={onClose}
      columns={arrangeColumns(
        withReportStatus(detailColumns(), layout.data),
        layout.data,
        facilityLayout.data,
        groups.data,
      )}
      list={list}
      tableId="report-summary-detail"
      getRowId={(row) => row.id}
      errorMessage="Không tải được danh sách kiểm tra."
      emptyMessage="Không có lượt kiểm tra."
    />
  );
}
