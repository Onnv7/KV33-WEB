import { LastUpdateInfo } from '@/components/ui/last-update';
import { Pencil, Trash2 } from 'lucide-react';
import type { ColumnDef } from '@/components/ui/data-table';
import type { InspectionSchedule } from '@/lib/features/inspection/inspection.types';
import { formatIsoDateVi } from '@/lib/features/inspection/schedule-month';
import { formatFacilityAddress } from '@/lib/features/inspection/facility-address';
import {
  inspectionStatusBadgeClasses,
  inspectionStatusLabels,
  inspectionTypeLabels,
  lateBadgeLabel,
  postponedBadgeLabel,
} from '@/lib/features/inspection/labels';

export function getInspectionColumns({
  isAdmin,
  isManager,
  showActions,
  isDeleting,
  onEdit,
  onDelete,
}: {
  isAdmin: boolean;
  isManager: boolean;
  showActions: boolean;
  isDeleting: boolean;
  onEdit: (schedule: InspectionSchedule) => void;
  onDelete: (schedule: InspectionSchedule) => void;
}): ColumnDef<InspectionSchedule>[] {
  const columns: ColumnDef<InspectionSchedule>[] = [
    {
      id: 'date',
      header: 'Ngày kiểm tra',
      width: '125px',
      cell: (item) => (
        <span className="whitespace-nowrap tabular-nums">
          {formatIsoDateVi(item.inspectionDay)}
        </span>
      ),
    },
    {
      id: 'facility',
      header: 'Cơ sở',
      width: '260px',
      cell: ({ facility }) => (
        <>
          <p className="font-medium">{facility.name}</p>
          <p className="text-muted-foreground text-xs">
            {formatFacilityAddress(facility)}
          </p>
        </>
      ),
    },
    ...(isManager
      ? [
          {
            id: 'officer',
            header: 'Cán bộ',
            width: '170px',
            cell: (item: InspectionSchedule) => (
              <span className="wrap-anywhere">{item.officerName || '—'}</span>
            ),
          },
        ]
      : []),
    {
      id: 'type',
      header: 'Loại kiểm tra',
      width: '120px',
      cell: (item) => inspectionTypeLabels[item.type] ?? '—',
    },
    {
      id: 'status',
      header: 'Trạng thái',
      width: '220px',
      cell: (item) => {
        const status = item.inspectionStatus;
        const showPostponed = item.postponed && status !== 'RESCHEDULED';
        return (
          <div className="flex flex-wrap items-center gap-1">
            {status ? (
              <span
                className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${inspectionStatusBadgeClasses[status]}`}
              >
                {inspectionStatusLabels[status]}
              </span>
            ) : (
              '—'
            )}
            {showPostponed && (
              <span className="inline-flex rounded-full bg-violet-500/10 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-violet-700">
                {postponedBadgeLabel}
              </span>
            )}
            {item.late && (
              <span className="inline-flex rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-amber-700">
                {lateBadgeLabel}
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: 'note',
      header: 'Ghi chú',
      width: '220px',
      cell: (item) => (
        <p className="wrap-anywhere whitespace-pre-line">
          {item.registrationNote || '—'}
        </p>
      ),
    },
  ];

  if (isAdmin) {
    columns.push({
      id: 'lastUpdate',
      header: 'Cập nhật cuối',
      width: '170px',
      cell: (row) => <LastUpdateInfo value={row.lastUpdate} />,
    });
  }

  if (showActions) {
    columns.push({
      id: 'actions',
      header: 'Thao tác',
      align: 'center',
      width: '110px',
      hideable: false,
      cell: (item) => {
        if (!item.canEdit && !item.canDelete) return null;
        return (
          <div className="flex w-full items-center justify-center gap-1">
            {item.canEdit && (
              <button
                type="button"
                title="Sửa lịch"
                aria-label={`Sửa lịch ${item.facility.name}`}
                disabled={isDeleting}
                onClick={() => onEdit(item)}
                className="text-muted-foreground hover:bg-primary/10 hover:text-primary rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Pencil size={16} aria-hidden />
              </button>
            )}
            {item.canDelete && (
              <button
                type="button"
                title="Xóa lịch"
                aria-label={`Xóa lịch ${item.facility.name}`}
                disabled={isDeleting}
                onClick={() => onDelete(item)}
                className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={16} aria-hidden />
              </button>
            )}
          </div>
        );
      },
    });
  }

  return columns;
}
