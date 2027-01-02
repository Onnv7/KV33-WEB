import {
  attachHeaderFilters,
  useListHeaderFilters,
} from '../hooks/use-list-header-filters';
import { ColumnFacetFilter } from './column-facet-filter';
import { arrangeColumns } from '@/features/table-column/arrange-columns';
import { useColumnGroups } from '@/features/table-column/hooks/use-column-groups';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { RowAction } from '@/shared/ui/row-action';
import { inspectionTypeTone } from '@/features/inspection/inspection-type';
import { Eye, Gavel, Lock, Pencil, Trash2 } from 'lucide-react';
import { inspectionStatusTones } from '@/features/inspection/labels';
import { Badge } from '@/shared/ui/badge';
import { FacilityStatusBadge } from '@/features/facility/components/facility-status-badge';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { reportDate } from '../date-ranges';
import type { useReportPage } from '../hooks/use-report-page';
import type { Report, ReportFilter } from '../types/report.types';
import {
  DateRangeFilter,
  filterPanel,
  LoadError,
  OfficerFilter,
  type OfficerResource,
  ReportSearch,
  validRange,
} from './report-controls';
import { reportText, withReportStatus, yesNo } from '../report-values';
import { ReportExport } from './report-export';
import { FacilityChangedBadge } from './facility-changes';

const reportColumns: ColumnDef<Report>[] = [
  {
    id: 'facility',
    header: 'Cơ sở',
    width: '18rem',
    cell: ({ facility }) => (
      <div className="whitespace-normal">
        <p className="font-medium">{reportText(facility.name)}</p>
        <FacilityChangedBadge changes={facility.changes} />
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
    id: 'report-dates',
    header: 'Ngày đăng ký / báo cáo',
    cell: (row) => (
      <div className="space-y-0.5 whitespace-nowrap tabular-nums">
        <div>
          <span className="text-muted-foreground inline-block w-14 text-xs">
            Đăng ký
          </span>
          <span className="text-muted-foreground">
            {reportDate(row.scheduledOn)}
          </span>
        </div>
        <div>
          <span className="inline-block w-14 text-xs font-medium">Báo cáo</span>
          <span className="text-foreground font-semibold">
            {reportDate(row.reportedOn)}
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'penalty',
    header: 'Xử phạt',
    cell: (row) => (
      <Badge tone={row.penalty ? 'red' : 'neutral'}>
        {row.penalty ? 'Có' : 'Không'}
      </Badge>
    ),
  },
  {
    id: 'postponed',
    header: 'Dời lịch',
    cell: (row) => (
      <Badge
        tone={row.postponed ? inspectionStatusTones.RESCHEDULED : 'neutral'}
      >
        {yesNo(row.postponed)}
      </Badge>
    ),
  },
  {
    id: 'status',
    header: 'Trạng thái cơ sở',
    cell: (row) => <FacilityStatusBadge status={row.facilityStatus} />,
  },
];

export function ReportList({
  list,
  resourceKey,
  officers,
  canWrite,
  windowClosed,
  onDetail,
  onEdit,
  onPenalty,
  onDelete,
}: {
  list: ReturnType<typeof useReportPage<Report, ReportFilter>>;
  officers?: OfficerResource;
  resourceKey: string;
  canWrite: boolean;
  windowClosed: boolean;
  onDetail: (row: Report) => void;
  onEdit: (row: Report) => void;
  onPenalty: (row: Report) => void;
  onDelete: (row: Report) => void;
}) {
  const { filters, changeFilters } = list;
  const layout = useTableLayout('report');
  const groups = useColumnGroups('report');
  const facilityLayout = useTableLayout('facility');
  const headerFilters = useListHeaderFilters(
    'report',
    filters,
    changeFilters,
    officers,
    layout.data,
    facilityLayout.data,
  );
  const valid = validRange(filters);
  const columns: ColumnDef<Report>[] = [
    ...reportColumns,
    {
      id: 'actions',
      header: 'Thao tác',
      hideable: false,
      cell: (row) => (
        <div className="flex items-center gap-0.5">
          {canWrite &&
            (windowClosed ||
              (!row.canEdit && !row.canDelete && !row.canPenalize)) && (
              <RowAction icon={Lock} label="Đã khóa" disabled />
            )}
          <RowAction
            icon={Eye}
            label={`Xem chi tiết ${row.facility.name}`}
            hint="Xem chi tiết"
            tone="neutral"
            onClick={() => onDetail(row)}
          />
          {canWrite && !windowClosed && row.canEdit && (
            <RowAction
              icon={Pencil}
              label={`Sửa báo cáo ${row.facility.name}`}
              hint="Sửa báo cáo"
              onClick={() => onEdit(row)}
            />
          )}
          {canWrite && !windowClosed && row.canPenalize && (
            <RowAction
              icon={Gavel}
              label={`${row.penalty ? 'Sửa xử phạt' : 'Xử phạt'} ${row.facility.name}`}
              hint={row.penalty ? 'Sửa xử phạt' : 'Xử phạt'}
              tone="warning"
              onClick={() => onPenalty(row)}
            />
          )}
          {canWrite && !windowClosed && row.canDelete && (
            <RowAction
              icon={Trash2}
              label={`Xóa báo cáo ${row.facility.name}`}
              hint="Xóa báo cáo"
              tone="danger"
              onClick={() => onDelete(row)}
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex h-full min-w-0 flex-col gap-3">
      <div className={`${filterPanel} shrink-0`}>
        <DateRangeFilter range={filters} onChange={changeFilters} />
        <div className="flex flex-wrap items-end gap-3">
          <ReportSearch
            onSearch={(keyword) =>
              changeFilters({ keyword: keyword || undefined })
            }
          />
          <OfficerFilter
            resource={officers}
            value={filters.officerId}
            onChange={(officerId) =>
              changeFilters({ officerId: officerId || undefined })
            }
          />
          <label className="flex h-9 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={filters.onlyLate ?? false}
              onChange={(event) =>
                changeFilters({ onlyLate: event.target.checked || undefined })
              }
            />
            Chỉ báo cáo trễ hạn
          </label>
          <ColumnFacetFilter
            source="report"
            filters={filters}
            changeFilters={changeFilters}
            resourceKey={resourceKey}
          />
          <ReportExport
            filters={filters}
            layout={layout.data}
            disabled={
              !valid || layout.loading || !layout.data || Boolean(layout.error)
            }
          />
        </div>
      </div>
      {valid &&
        (list.error ? (
          <LoadError retry={list.retry}>
            Không tải được danh sách đã báo cáo.
          </LoadError>
        ) : (
          <div className="min-h-80 flex-1">
            <DataTable
              tableId="daily-report-reported"
              columns={
                layout.loading
                  ? []
                  : attachHeaderFilters(
                      arrangeColumns(
                        withReportStatus(columns, layout.data),
                        layout.data,
                        facilityLayout.data,
                        groups.data,
                      ),
                      headerFilters,
                    )
              }
              data={list.data?.items ?? []}
              sorting={
                filters.sortBy && filters.sortDir
                  ? { sortBy: filters.sortBy, sortDir: filters.sortDir }
                  : undefined
              }
              onSortChange={(sorting) => changeFilters(sorting)}
              loading={list.loading || layout.loading}
              getRowId={(row) => row.id}
              onRowDoubleClick={onDetail}
              pagination={list.pagination}
              emptyMessage="Không tìm thấy báo cáo trong khoảng đã chọn."
            />
          </div>
        ))}
    </div>
  );
}
