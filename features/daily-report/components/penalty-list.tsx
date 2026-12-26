import { Pencil, Plus, Trash2 } from 'lucide-react';
import { ownerTypeMap, ownerTypeTones } from '@/shared/constants/enum.constant';
import { Badge } from '@/shared/ui/badge';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { LastUpdateInfo } from '@/shared/ui/last-update';
import { reportDate } from '../date-ranges';
import type { useReportPage } from '../hooks/use-report-page';
import { fineText } from '../penalty-values';
import { reportText } from '../report-values';
import type { Penalty, PenaltyFilter } from '../types/penalty.types';
import {
  DateRangeFilter,
  filterPanel,
  LoadError,
  OfficerFilter,
  type OfficerResource,
  primaryButton,
  ReportSearch,
  secondaryButton,
  validRange,
} from './report-controls';
import { PenaltyExport } from './penalty-export';

export function PenaltyList({
  list,
  officers,
  isAdmin,
  canWrite,
  windowClosed,
  onAdd,
  onEdit,
  onDelete,
}: {
  list: ReturnType<typeof useReportPage<Penalty, PenaltyFilter>>;
  officers?: OfficerResource;
  isAdmin: boolean;
  canWrite: boolean;
  windowClosed: boolean;
  onAdd: () => void;
  onEdit: (row: Penalty) => void;
  onDelete: (row: Penalty) => void;
}) {
  const { filters, changeFilters } = list;
  const columns: ColumnDef<Penalty>[] = [
    {
      id: 'facility',
      header: 'Cơ sở',
      width: '18rem',
      cell: ({ facility }) => (
        <div className="whitespace-normal">
          <p className="font-medium">{reportText(facility.name)}</p>
          <p className="text-muted-foreground">
            {reportText(facility.address)}
          </p>
        </div>
      ),
    },
    {
      id: 'owner',
      header: 'Tổ chức/Cá nhân',
      cell: ({ facility }) =>
        facility.ownerType ? (
          <Badge tone={ownerTypeTones[facility.ownerType]}>
            {ownerTypeMap[facility.ownerType]}
          </Badge>
        ) : (
          'Chưa rõ loại'
        ),
    },
    {
      id: 'officer',
      header: 'Cán bộ',
      cell: (row) => reportText(row.officerName),
    },
    {
      id: 'date',
      header: 'Ngày báo cáo',
      cell: (row) => (
        <div className="space-y-0.5 whitespace-nowrap tabular-nums">
          <div className="font-semibold">
            Xử phạt: {reportDate(row.penaltyReportedOn)}
          </div>
          <div className="text-muted-foreground">
            Kiểm tra: {reportDate(row.inspectionReportedOn)}
          </div>
        </div>
      ),
    },
    {
      id: 'shortcomings',
      header: 'Tồn tại thiếu sót',
      align: 'right',
      cell: (row) => row.shortcomingCount.toLocaleString('vi-VN'),
    },
    {
      id: 'violations',
      header: 'Hành vi VPHC',
      align: 'right',
      cell: (row) => row.violationCount.toLocaleString('vi-VN'),
    },
    {
      id: 'fine',
      header: 'Tiền phạt',
      align: 'right',
      cell: (row) => (
        <span className="whitespace-nowrap tabular-nums">
          {fineText(row.fineMillions)}
        </span>
      ),
    },
    ...(isAdmin
      ? [
          {
            id: 'updated',
            header: 'Cập nhật cuối',
            cell: (row: Penalty) =>
              row.lastUpdate ? (
                <LastUpdateInfo value={row.lastUpdate} inline />
              ) : (
                '-'
              ),
          },
        ]
      : []),
    {
      id: 'actions',
      header: 'Thao tác',
      hideable: false,
      cell: (row) => (
        <div className="flex items-center gap-1.5">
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
        <div>
          <p className="mb-1 text-sm font-medium">Ngày báo cáo xử phạt</p>
          <DateRangeFilter range={filters} onChange={changeFilters} />
        </div>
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
          <PenaltyExport filters={filters} disabled={!validRange(filters)} />
          {canWrite && (
            <button
              type="button"
              className={primaryButton}
              disabled={windowClosed}
              onClick={onAdd}
            >
              <Plus size={16} aria-hidden /> Thêm xử phạt
            </button>
          )}
        </div>
      </div>
      {validRange(filters) &&
        (list.error ? (
          <LoadError retry={list.retry}>
            Không tải được danh sách xử phạt.
          </LoadError>
        ) : (
          <div className="min-h-80 flex-1">
            <DataTable
              tableId="daily-report-penalties"
              columns={columns}
              data={list.data?.items ?? []}
              loading={list.loading}
              getRowId={(row) => row.inspectionId}
              pagination={list.pagination}
            />
          </div>
        ))}
    </div>
  );
}
