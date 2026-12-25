import { Eye, Pencil, Trash2 } from 'lucide-react';
import {
  inspectionTypeLabels,
  inspectionTypeTones,
  inspectionStatusTones,
  lateBadgeTone,
  lateBadgeLabel,
} from '@/features/inspection/labels';
import { Badge } from '@/shared/ui/badge';
import {
  facilityStatusMap,
  facilityStatusTones,
} from '@/shared/constants/enum.constant';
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
  secondaryButton,
  validRange,
} from './report-controls';
import { agencyNames, reportText, yesNo } from '../report-values';
import { ReportExport } from './report-export';

const reportColumns: ColumnDef<Report>[] = [
  {
    id: 'facility',
    header: 'Cơ sở',
    width: '18rem',
    cell: ({ facility, late }) => (
      <div className="space-y-1 whitespace-normal">
        <p className="font-medium">{reportText(facility.name)}</p>
        {late && <Badge tone={lateBadgeTone}>{lateBadgeLabel}</Badge>}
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
      <Badge tone={inspectionTypeTones[row.type]}>
        {inspectionTypeLabels[row.type]}
      </Badge>
    ),
  },
  {
    id: 'scheduled',
    header: 'Ngày đăng ký kiểm tra',
    cell: (row) => reportDate(row.scheduledOn),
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
    id: 'reported',
    header: 'Ngày báo cáo',
    cell: (row) => reportDate(row.reportedOn),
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
    id: 'insurance',
    header: 'Đã mua bảo hiểm',
    cell: (row) => yesNo(row.hasInsurance),
  },
  {
    id: 'agency',
    header: 'Cơ quan phối hợp',
    width: '21rem',
    cell: (row) => (
      <span className="block max-w-84 wrap-anywhere whitespace-normal">
        {agencyNames(row.coordinatingAgencies)}
      </span>
    ),
  },
  {
    id: 'guidelines',
    header: 'Số hướng dẫn',
    cell: (row) => row.guidelineCount || 'Không',
  },
];

export function ReportList({
  list,
  officers,
  canWrite,
  windowClosed,
  onDetail,
  onEdit,
  onDelete,
}: {
  list: ReturnType<typeof useReportPage<Report, ReportFilter>>;
  officers?: OfficerResource;
  canWrite: boolean;
  windowClosed: boolean;
  onDetail: (row: Report) => void;
  onEdit: (row: Report) => void;
  onDelete: (row: Report) => void;
}) {
  const { filters, changeFilters } = list;
  const valid = validRange(filters);
  const columns: ColumnDef<Report>[] = [
    ...reportColumns,
    {
      id: 'actions',
      header: 'Thao tác',
      hideable: false,
      cell: (row) => (
        <div className="flex items-center gap-1.5">
          {canWrite && (windowClosed || (!row.canEdit && !row.canDelete)) && (
            <Badge>Đã khóa</Badge>
          )}
          <button
            type="button"
            className={secondaryButton}
            aria-label="Xem chi tiết"
            title="Xem chi tiết"
            onClick={() => onDetail(row)}
          >
            <Eye size={16} aria-hidden />
          </button>
          {canWrite && !windowClosed && row.canEdit && (
            <button
              type="button"
              className={secondaryButton + ' text-primary'}
              onClick={() => onEdit(row)}
            >
              <Pencil size={14} aria-hidden /> Sửa
            </button>
          )}
          {canWrite && !windowClosed && row.canDelete && (
            <button
              type="button"
              className={secondaryButton + ' text-destructive'}
              onClick={() => onDelete(row)}
            >
              <Trash2 size={14} aria-hidden /> Xóa
            </button>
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
            Chỉ báo bù
          </label>
          <ReportExport filters={filters} disabled={!valid} />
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
              columns={columns}
              data={list.data?.items ?? []}
              loading={list.loading}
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
