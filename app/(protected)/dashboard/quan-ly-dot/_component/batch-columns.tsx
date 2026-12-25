import { LastUpdateInfo } from '@/components/ui/last-update';
import { Lock, Pencil, Trash2 } from 'lucide-react';
import type { ColumnDef } from '@/components/ui/data-table';
import { BatchStatus } from '@/lib/constant/enum.constant';
import type { BatchType } from '@/lib/features/batch/types/batch.types';

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('vi-VN');
}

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
      cell: (row) => {
        const isOpen = row.status === BatchStatus.OPEN;
        return (
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
              isOpen
                ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400'
                : 'bg-slate-500/10 text-slate-600 dark:bg-slate-500/20 dark:text-slate-400'
            }`}
          >
            {isOpen ? 'Đang mở' : 'Đã đóng'}
          </span>
        );
      },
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
          {formatDate(row.createdAt)}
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
                <button
                  type="button"
                  title="Đổi tên"
                  aria-label={`Đổi tên đợt ${row.name}`}
                  disabled={isSubmitting}
                  onClick={() => onRename(row)}
                  className="text-muted-foreground hover:bg-primary/10 hover:text-primary rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Pencil size={17} />
                </button>
                <button
                  type="button"
                  title="Đóng đợt"
                  aria-label={`Đóng đợt ${row.name}`}
                  disabled={isSubmitting}
                  onClick={() => onClose(row)}
                  className="text-muted-foreground rounded-lg p-2 transition hover:bg-amber-500/10 hover:text-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Lock size={17} />
                </button>
              </>
            )}
            {canDelete && (
              <button
                type="button"
                title="Xóa"
                aria-label={`Xóa đợt ${row.name}`}
                disabled={isSubmitting}
                onClick={() => onDelete(row)}
                className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={17} />
              </button>
            )}
          </div>
        );
      },
    },
  ];
}
