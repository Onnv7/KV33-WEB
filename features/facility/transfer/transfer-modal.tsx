'use client';

import { useState } from 'react';
import { ArrowRightLeft } from 'lucide-react';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import DropList from '@/shared/ui/drop-list';
import { FieldTitleForm } from '@/shared/ui/field-title-form';
import { textareaClass } from '@/shared/ui/form-classes';
import { Modal } from '@/shared/ui/modal';
import { transferApi } from './transfer.api';

export function TransferModal({
  facilityIds,
  excludeAccountId,
  immediate,
  onClose,
}: {
  facilityIds: string[];
  excludeAccountId?: string;
  immediate: boolean;
  onClose: (done: boolean) => void;
}) {
  const toast = useToast();
  const officers = useResource('transfer-officers', transferApi.officers);
  const [toAccountId, setToAccountId] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const options = (officers.data ?? [])
    .filter(({ id }) => id !== excludeAccountId)
    .map(({ id, fullName }) => ({ value: id, label: fullName }));

  async function submit() {
    if (!toAccountId || busy) return;
    setBusy(true);
    try {
      await transferApi.create({
        facilityIds,
        toAccountId,
        note: note.trim() || undefined,
      });
      toast.success({
        title: immediate ? 'Đã điều chuyển' : 'Đã gửi yêu cầu điều chuyển',
        message: immediate
          ? `Đã chuyển ${facilityIds.length} cơ sở.`
          : `Chờ cán bộ nhận đồng ý ${facilityIds.length} cơ sở.`,
      });
      onClose(true);
    } catch {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      title="Điều chuyển cơ sở"
      maxWidth="max-w-lg"
      fitContent
      onClose={() => !busy && onClose(false)}
    >
      <div className="space-y-4 text-sm">
        <div className="bg-primary/5 ring-primary/10 flex items-center gap-3 rounded-xl p-3 ring-1">
          <span className="bg-primary flex h-10 w-10 items-center justify-center rounded-xl text-white">
            <ArrowRightLeft size={20} aria-hidden />
          </span>
          <div>
            <p className="text-foreground font-semibold">
              {facilityIds.length.toLocaleString('vi-VN')} cơ sở đã chọn
            </p>
            <p className="text-muted-foreground text-xs">
              {immediate
                ? 'Chuyển ngay trong đợt đang mở.'
                : 'Cán bộ nhận cần đồng ý thì cơ sở mới được chuyển.'}
            </p>
          </div>
        </div>
        <FieldTitleForm label="Cán bộ nhận" required htmlFor="transfer-to">
          <DropList
            id="transfer-to"
            value={toAccountId}
            placeholder={
              officers.loading ? 'Đang tải cán bộ…' : 'Chọn cán bộ nhận'
            }
            options={options}
            onChange={setToAccountId}
          />
        </FieldTitleForm>
        <FieldTitleForm label="Ghi chú" htmlFor="transfer-note">
          <textarea
            id="transfer-note"
            rows={2}
            maxLength={500}
            value={note}
            placeholder="Lý do điều chuyển (không bắt buộc)"
            onChange={(event) => setNote(event.target.value)}
            className={textareaClass()}
          />
        </FieldTitleForm>
        <ul className="text-muted-foreground space-y-1 rounded-lg bg-slate-50 p-3 text-xs">
          <li>• Lịch kiểm tra đã đăng ký vẫn do cán bộ cũ kiểm tra.</li>
          <li>• Báo cáo đã nộp giữ nguyên như lịch sử.</li>
        </ul>
        <div className="border-border flex justify-end gap-2 border-t pt-4">
          <button
            type="button"
            disabled={busy}
            onClick={() => onClose(false)}
            className="border-border hover:bg-muted h-9 rounded-lg border px-3 font-medium"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={!toAccountId || busy}
            onClick={() => void submit()}
            className="bg-primary hover:bg-primary-hover h-9 rounded-lg px-3 font-medium text-white disabled:opacity-50"
          >
            {busy ? 'Đang gửi…' : immediate ? 'Điều chuyển' : 'Gửi yêu cầu'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
