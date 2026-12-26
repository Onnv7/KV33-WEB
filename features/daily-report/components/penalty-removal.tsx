import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { useReportAction } from '../hooks/use-report-action';
import { penaltyApi } from '../penalty.api';
import type { Penalty } from '../types/penalty.types';

export function PenaltyRemoval({
  row,
  disabled,
  onClose,
  onSaved,
}: {
  row: Penalty;
  disabled: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { busy, run } = useReportAction(onSaved);
  return (
    <ConfirmModal
      open
      title="Xóa xử phạt"
      confirmLabel="Xóa xử phạt"
      loadingLabel="Đang xóa…"
      isLoading={busy}
      onClose={onClose}
      onConfirm={() => {
        if (!disabled)
          void run(() => penaltyApi.remove(row.inspectionId), 'Đã xóa xử phạt');
      }}
    >
      Xóa xử phạt của <strong>{row.facility.name}</strong>? Báo cáo kiểm tra vẫn
      được giữ.
      {disabled && (
        <p className="text-destructive">
          Đã hết giờ nhập báo cáo hoặc báo cáo đã khóa.
        </p>
      )}
    </ConfirmModal>
  );
}
