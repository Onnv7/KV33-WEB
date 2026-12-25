import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { Modal } from '@/shared/ui/modal';
import { useReportAction } from '../hooks/use-report-action';
import { reportService } from '../report.service';
import type { PendingReport, Report } from '../types/report.types';

export type ReportRemoval =
  { kind: 'delete'; row: Report } | { kind: 'clear'; row: PendingReport };

export function ReportConfirmation({
  action,
  isAdmin,
  disabled,
  onClose,
  onSaved,
}: {
  action: ReportRemoval;
  isAdmin: boolean;
  disabled: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { busy, run } = useReportAction(onSaved);
  const deleting = action.kind === 'delete';
  const withPenalty =
    action.kind === 'delete' && isAdmin && action.row.hasPenalty;
  const facility = <strong>{action.row.facility.name}</strong>;
  if (disabled && !busy) {
    return (
      <Modal open title="Đã khóa nhập báo cáo" fitContent onClose={onClose}>
        <p className="text-sm">Đã hết giờ nhập báo cáo hoặc báo cáo đã khóa.</p>
      </Modal>
    );
  }
  return (
    <ConfirmModal
      open
      title={deleting ? 'Xóa báo cáo' : 'Bỏ dời lịch'}
      confirmLabel={
        withPenalty ? 'Xóa cả hai' : deleting ? 'Xóa báo cáo' : 'Bỏ dời lịch'
      }
      loadingLabel="Đang cập nhật…"
      isLoading={busy}
      onClose={onClose}
      onConfirm={() => {
        if (deleting)
          void run(
            () => reportService.remove(action.row.id, withPenalty),
            'Đã xóa báo cáo',
          );
        else
          void run(
            () => reportService.setPostponed(action.row.id, false),
            'Đã bỏ dời lịch',
          );
      }}
    >
      {withPenalty ? (
        <>
          Báo cáo của {facility} có xử phạt. Bạn có muốn xóa cả báo cáo và xử
          phạt?
        </>
      ) : deleting ? (
        <>Xóa báo cáo của {facility} và đưa lịch về danh sách chưa báo cáo?</>
      ) : (
        <>Bỏ dấu dời lịch kiểm tra của {facility}?</>
      )}
    </ConfirmModal>
  );
}
