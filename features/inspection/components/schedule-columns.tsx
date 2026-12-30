import { FacilityRoleValues } from '@/features/facility/components/facility-role-values';
import { RowAction } from '@/shared/ui/row-action';
import { inspectionTypeTone } from '@/features/inspection/inspection-type';
import { formatDate } from '@/shared/format-date';
import { Badge } from '@/shared/ui/badge';
import { LastUpdateInfo } from '@/shared/ui/last-update';
import { Pencil, Trash2 } from 'lucide-react';
import type { ColumnDef } from '@/shared/ui/data-table';
import type { InspectionSchedule } from '@/features/inspection/types/inspection.types';

import {
  inspectionStatusTones,
  inspectionStatusLabels,
  lateBadgeTone,
  lateBadgeLabel,
  postponedBadgeLabel,
} from '@/features/inspection/labels';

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
      id: 'inspectionDate',
      header: 'Ngày kiểm tra',
      width: '125px',
      cell: (item) => (
        <span className="whitespace-nowrap tabular-nums">
          {formatDate(item.inspectionDay)}
        </span>
      ),
    },
    {
      id: 'facilityName',
      header: 'Tên cơ sở',
      width: '260px',
      cell: ({ facility }) => <p className="font-medium">{facility.name}</p>,
    },
    {
      id: 'pc07Code',
      header: 'Mã PC07',
      cell: ({ facility }) => facility.pc07RecordCode || '—',
    },
    {
      id: 'streetName',
      header: 'Số nhà/đường',
      cell: ({ facility }) => facility.streetName || '—',
    },
    {
      id: 'neighborhood',
      header: 'Khu phố',
      cell: ({ facility }) => facility.neighborhood || '—',
    },
    {
      id: 'ward',
      header: 'Phường',
      cell: ({ facility }) => facility.ward || '—',
    },
    {
      id: 'facilityValues',
      header: 'Thông tin cơ sở',
      cell: ({ facilityValues }) => (
        <FacilityRoleValues values={facilityValues} />
      ),
    },
    ...(isManager
      ? [
          {
            id: 'officer',
            header: 'Cán bộ kiểm tra',
            width: '170px',
            cell: (item: InspectionSchedule) => (
              <span className="wrap-anywhere">{item.officerName || '—'}</span>
            ),
          },
        ]
      : []),
    {
      id: 'inspectionType',
      header: 'Loại kiểm tra',
      width: '120px',
      cell: (item) =>
        item.type ? (
          <Badge tone={inspectionTypeTone(item.type.id)}>
            {item.type.name}
          </Badge>
        ) : (
          '—'
        ),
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
              <Badge tone={inspectionStatusTones[status]}>
                {inspectionStatusLabels[status]}
              </Badge>
            ) : (
              '—'
            )}
            {showPostponed && (
              <Badge tone={inspectionStatusTones.RESCHEDULED}>
                {postponedBadgeLabel}
              </Badge>
            )}
            {item.late && <Badge tone={lateBadgeTone}>{lateBadgeLabel}</Badge>}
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
              <RowAction
                icon={Pencil}
                label={`Sửa lịch ${item.facility.name}`}
                hint="Sửa lịch"
                disabled={isDeleting}
                onClick={() => onEdit(item)}
              />
            )}
            {item.canDelete && (
              <RowAction
                icon={Trash2}
                label={`Xóa lịch ${item.facility.name}`}
                hint="Xóa lịch"
                tone="danger"
                disabled={isDeleting}
                onClick={() => onDelete(item)}
              />
            )}
          </div>
        );
      },
    });
  }

  return columns;
}
