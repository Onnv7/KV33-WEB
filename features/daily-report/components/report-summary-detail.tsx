import { arrangeColumns } from '@/features/table-column/arrange-columns';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import {
  FacilityAppendix,
  facilityStatusMap,
  facilityStatusTones,
  ownerTypeMap,
  ownerTypeTones,
} from '@/shared/constants/enum.constant';
import { Badge } from '@/shared/ui/badge';
import type { ColumnDef } from '@/shared/ui/data-table';
import { reportDate } from '../date-ranges';
import { useReportPage } from '../hooks/use-report-page';
import { reportService } from '../report.service';
import { reportText, yesNo } from '../report-values';
import type { Report, ReportFilter } from '../types/report.types';
import { AppendixBadges } from './appendix-badges';
import { SummaryDetail } from './summary-detail';

function detailColumns(appendix?: string): ColumnDef<Report>[] {
  return [
    {
      id: 'facility',
      header: 'Cơ sở',
      width: '17rem',
      cell: ({ facility }) => {
        const appendices = facility.appendices ?? [
          ...new Set([
            ...(facility.group === 1
              ? [FacilityAppendix.APPENDIX_2_GROUP_1]
              : []),
            ...(facility.group === 2
              ? [FacilityAppendix.APPENDIX_2_GROUP_2]
              : []),
            ...(facility.inAppendix7 ? [FacilityAppendix.APPENDIX_7] : []),
            ...(appendix && appendix !== 'none' ? [appendix] : []),
          ]),
        ];
        return (
          <div className="space-y-1 whitespace-normal">
            <p className="font-medium">{reportText(facility.name)}</p>
            <p className="text-muted-foreground">
              {reportText(facility.address)}
            </p>
            <div className="flex flex-wrap gap-1">
              {(facility.appendices ||
                appendix === 'none' ||
                appendices.length > 0) && (
                <AppendixBadges appendices={appendices} />
              )}
              {facility.ownerType && (
                <Badge tone={ownerTypeTones[facility.ownerType]}>
                  {ownerTypeMap[facility.ownerType]}
                </Badge>
              )}
            </div>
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
      cell: (row) => (
        <Badge tone={facilityStatusTones[row.facilityStatus]}>
          {facilityStatusMap[row.facilityStatus]}
        </Badge>
      ),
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
  onClose,
}: {
  title: string;
  filters: ReportFilter;
  onClose: () => void;
}) {
  const layout = useTableLayout('report');
  const list = useReportPage(
    'report-summary-detail',
    () => filters,
    reportService.list,
  );

  return (
    <SummaryDetail
      title={title}
      onClose={onClose}
      columns={arrangeColumns(detailColumns(filters.appendix), layout.data)}
      list={list}
      tableId="report-summary-detail"
      getRowId={(row) => row.id}
      errorMessage="Không tải được danh sách kiểm tra."
      emptyMessage="Không có lượt kiểm tra."
    />
  );
}
