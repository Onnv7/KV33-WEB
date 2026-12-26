import { RowAction } from '@/shared/ui/row-action';
import { formatDate } from '@/shared/format-date';
import { LastUpdateInfo } from '@/shared/ui/last-update';
import { Lock, Pencil, Trash2 } from 'lucide-react';
import type { ColumnDef } from '@/shared/ui/data-table';
import { Badge } from '@/shared/ui/badge';
import {
  BatchStatus,
  batchStatusMap,
  batchStatusTones,
} from '@/shared/constants/enum.constant';
import type { BatchType } from '@/features/batch/types/batch.types';

export function getBatchColumns({
  isSubmitting,
  onRename,
  onClose,
  onDelete,
}: {
  isSubmitting: boolean;
  onRename: (batch: BatchType) => void;
  onClose: (batch: BatchType) => void;
  onDelete: (batch: BatchType) => void;
}): ColumnDef<BatchType>[] {
  return [
    {
      id: 'name',
      header: 'Tên đợt',
      width: '280px',
      cell: (row) => (
        <span className="text-foreground font-semibold">{row.name}</span>
      ),
    },
    {
      id: 'status',
      header: 'Trạng thái',
      align: 'center',
      width: '140px',
      cell: (row) => (
        <Badge tone={batchStatusTones[row.status]}>
          {batchStatusMap[row.status]}
        </Badge>
      ),
    },
    {
      id: 'facilityCount',
      header: 'Số cơ sở',
      align: 'center',
      width: '120px',
      cell: (row) => (
        <span className="whitespace-nowrap tabular-nums">
          {row.facilityCount.toLocaleString('vi-VN')}
        </span>
      ),
    },
    {
      id: 'createdAt',
      header: 'Ngày tạo',
      align: 'center',
      width: '140px',
      cell: (row) => (
        <span className="whitespace-nowrap tabular-nums">
          {formatDate(row.createdAt, 'local')}
        </span>
      ),
    },
    {
      id: 'lastUpdate',
      header: 'Cập nhật cuối',
      width: '170px',
      cell: (row) => <LastUpdateInfo value={row.lastUpdate} />,
    },
    {
      id: 'actions',
      header: 'Thao tác',
      align: 'center',
      width: '140px',
      hideable: false,
      cell: (row) => {
        const isOpen = row.status === BatchStatus.OPEN;
        const canDelete = row.facilityCount === 0;

        if (!isOpen && !canDelete) return null;

        return (
          <div className="flex w-full items-center justify-center gap-1">
            {isOpen && (
              <>
                <RowAction
                  icon={Pencil}
                  label={`Đổi tên đợt ${row.name}`}
                  hint="Đổi tên"
                  disabled={isSubmitting}
                  onClick={() => onRename(row)}
                />
                <RowAction
                  icon={Lock}
                  label={`Đóng đợt ${row.name}`}
                  hint="Đóng đợt"
                  tone="warning"
                  disabled={isSubmitting}
                  onClick={() => onClose(row)}
                />
              </>
            )}
            {canDelete && (
              <RowAction
                icon={Trash2}
                label={`Xóa đợt ${row.name}`}
                hint="Xóa"
                tone="danger"
                disabled={isSubmitting}
                onClick={() => onDelete(row)}
              />
            )}
          </div>
        );
      },
    },
  ];
}
