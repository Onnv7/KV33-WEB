import {
  attachHeaderFilters,
  useListHeaderFilters,
} from '../hooks/use-list-header-filters';
import { RowAction } from '@/shared/ui/row-action';
import { CalendarX2, ClipboardPen } from 'lucide-react';
import { inspectionTypeTone } from '@/features/inspection/inspection-type';
import { Badge } from '@/shared/ui/badge';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import { inspectionStatusTones } from '@/features/inspection/labels';
import { daysBetween, reportDate } from '../date-ranges';
import { reportText } from '../report-values';
import type { useReportPage } from '../hooks/use-report-page';
import type { PendingFilter, PendingReport } from '../types/report.types';
import {
  filterPanel,
  LoadError,
  OfficerFilter,
  type OfficerResource,
  ReportSearch,
} from './report-controls';

function PendingBadge({ row }: { row: PendingReport }) {
  if (row.postponed)
    return <Badge tone={inspectionStatusTones.RESCHEDULED}>Đã dời</Badge>;
  const days = daysBetween(row.scheduledOn, todayInVietnam());
  return days > 0 ? (
    <Badge tone={inspectionStatusTones.OVERDUE}>{`Quá hạn ${days} ngày`}</Badge>
  ) : (
    <Badge tone={inspectionStatusTones.DUE_TODAY}>Hôm nay</Badge>
  );
}

export function pendingColumns(): ColumnDef<PendingReport>[] {
  return [
    {
      id: 'scheduled',
      header: 'Ngày đăng ký kiểm tra',
      cell: (row) => reportDate(row.scheduledOn),
    },
    {
      id: 'facility',
      header: 'Cơ sở',
      width: '20rem',
      cell: ({ facility }) => (
        <div className="whitespace-normal">
          <p className="font-medium">{reportText(facility.name)}</p>
          <p className="text-muted-foreground text-xs">
            {reportText(facility.address)}
          </p>
        </div>
      ),
    },
    {
      id: 'officer',
      header: 'Cán bộ',
      cell: (row) => reportText(row.officerName),
    },
    {
      id: 'type',
      header: 'Loại kiểm tra',
      cell: (row) => (
        <Badge tone={inspectionTypeTone(row.type.id)}>{row.type.name}</Badge>
      ),
    },
    {
      id: 'status',
      header: 'Tình trạng',
      cell: (row) => <PendingBadge row={row} />,
    },
  ];
}

export function PendingList({
  list,
  officers,
  canWrite,
  onReport,
  onClearPostponed,
}: {
  list: ReturnType<typeof useReportPage<PendingReport, PendingFilter>>;
  officers?: OfficerResource;
  canWrite: boolean;
  onReport: (row: PendingReport) => void;
  onClearPostponed: (row: PendingReport) => void;
}) {
  const headerFilters = useListHeaderFilters(
    'pending',
    list.filters,
    list.changeFilters,
    officers,
  );
  const columns = pendingColumns();
  if (canWrite)
    columns.push({
      id: 'actions',
      header: 'Thao tác',
      hideable: false,
      cell: (row) =>
        row.canReport && (
          <div className="flex gap-2">
            <RowAction
              icon={ClipboardPen}
              label={`Báo cáo ${row.facility.name}`}
              hint="Báo cáo"
              onClick={() => onReport(row)}
            />
            {row.postponed && (
              <RowAction
                icon={CalendarX2}
                label={`Bỏ dời lịch ${row.facility.name}`}
                hint="Bỏ dời lịch"
                tone="warning"
                onClick={() => onClearPostponed(row)}
              />
            )}
          </div>
        ),
    });
  return (
    <div className="flex h-full min-w-0 flex-col gap-3">
      <div className={`${filterPanel} shrink-0`}>
        <div className="flex flex-wrap items-end gap-3">
          <ReportSearch
            onSearch={(keyword) =>
              list.changeFilters({ keyword: keyword || undefined })
            }
          />
          <OfficerFilter
            resource={officers}
            value={list.filters.officerId}
            onChange={(officerId) =>
              list.changeFilters({ officerId: officerId || undefined })
            }
          />
        </div>
      </div>
      {list.error ? (
        <LoadError retry={list.retry}>
          Không tải được lịch chưa báo cáo.
        </LoadError>
      ) : (
        <div className="min-h-80 flex-1">
          <DataTable
            tableId="daily-report-pending"
            columns={attachHeaderFilters(columns, headerFilters)}
            data={list.data?.items ?? []}
            loading={list.loading}
            getRowId={(row) => row.id}
            pagination={list.pagination}
            emptyMessage="Không có lịch đến hạn chưa báo cáo."
          />
        </div>
      )}
    </div>
  );
}
