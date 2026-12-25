import { Eye, Pencil, Trash2 } from 'lucide-react';
import {
  inspectionTypeLabels,
  lateBadgeLabel,
} from '@/features/inspection/labels';
import { facilityStatusMap } from '@/shared/constants/enum.constant';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { reportDate } from '../date-ranges';
import type { useReportPage } from '../hooks/use-report-page';
import {
  coordinatingAgencyLabels,
  type Report,
  type ReportFilter,
} from '../types/report.types';
import {
  Badge,
  DateRangeFilter,
  filterPanel,
  LoadError,
  missing,
  OfficerFilter,
  type OfficerResource,
  ReportSearch,
  secondaryButton,
  validRange,
} from './report-controls';
import { yesNo } from './report-detail';
import { ReportExport } from './report-export';

const reportColumns: ColumnDef<Report>[] = [
  {
    id: 'facility',
    header: 'Cơ sở',
    width: '18rem',
    cell: ({ facility, late, postponed }) => (
      <div className="space-y-1 whitespace-normal">
        <p className="font-medium">{facility.name}</p>
        <div className="flex flex-wrap gap-1">
          {late && (
            <Badge className="bg-amber-100 text-amber-800">
              {lateBadgeLabel}
            </Badge>
          )}
          {postponed && (
            <Badge className="bg-sky-100 text-sky-800">Đã dời</Badge>
          )}
        </div>
      </div>
    ),
  },
  { id: 'officer', header: 'Cán bộ', accessorKey: 'officerName' },
  {
    id: 'type',
    header: 'Loại kiểm tra',
    cell: (row) => inspectionTypeLabels[row.type],
  },
  {
    id: 'scheduled',
    header: 'Ngày theo lịch',
    cell: (row) => reportDate(row.scheduledOn),
  },
  {
    id: 'inspected',
    header: 'Ngày kiểm tra',
    cell: (row) => reportDate(row.inspectedOn),
  },
  {
    id: 'reported',
    header: 'Ngày báo cáo',
    cell: (row) => reportDate(row.reportedOn),
  },
  {
    id: 'status',
    header: 'Trạng thái cơ sở',
    cell: (row) => facilityStatusMap[row.facilityStatus],
  },
  {
    id: 'insurance',
    header: 'Đã mua bảo hiểm',
    cell: (row) => yesNo(row.hasInsurance),
  },
  {
    id: 'agency',
    header: 'Cơ quan phối hợp',
    cell: (row) =>
      row.coordinatingAgency
        ? coordinatingAgencyLabels[row.coordinatingAgency]
        : missing,
  },
  {
    id: 'guidelines',
    header: 'Số hướng dẫn',
    cell: (row) => row.guidelineCount ?? missing,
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
            <Badge className="bg-muted text-muted-foreground">Đã khóa</Badge>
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
    <div className="space-y-3">
      <div className={filterPanel}>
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
          <div className="h-[52vh] min-h-80">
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
