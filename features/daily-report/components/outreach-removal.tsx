import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { useReportAction } from '../hooks/use-report-action';
import { outreachApi } from '../outreach.api';
import type { Outreach } from '../types/outreach.types';

export function OutreachRemoval({
  row,
  disabled,
  onClose,
  onSaved,
}: {
  row: Outreach;
  disabled: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { busy, run } = useReportAction(onSaved);
  return (
    <ConfirmModal
      open
      title="Xóa tuyên truyền"
      confirmLabel="Xóa tuyên truyền"
      loadingLabel="Đang xóa…"
      isLoading={busy}
      onClose={onClose}
      onConfirm={() => {
        if (!disabled)
          void run(() => outreachApi.remove(row.id), 'Đã xóa tuyên truyền');
      }}
    >
      Xóa tuyên truyền của <strong>{row.organisationName}</strong>?
      {disabled && (
        <p className="text-destructive">
          Đã hết giờ nhập báo cáo hoặc báo cáo đã khóa.
        </p>
      )}
    </ConfirmModal>
  );
}
