'use client';

import { useState } from 'react';
import { ArrowRight, Inbox } from 'lucide-react';
import { useAuth } from '@/features/auth/context/use-auth';
import { Role } from '@/shared/constants/enum.constant';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { Badge, type BadgeTone } from '@/shared/ui/badge';
import { Modal } from '@/shared/ui/modal';
import { transferApi, type FacilityTransfer } from './transfer.api';

const statuses: Record<
  FacilityTransfer['status'],
  { label: string; tone: BadgeTone }
> = {
  PENDING: { label: 'Chờ đồng ý', tone: 'amber' },
  ACCEPTED: { label: 'Đã chuyển', tone: 'emerald' },
  REJECTED: { label: 'Từ chối', tone: 'red' },
  CANCELLED: { label: 'Đã hủy', tone: 'neutral' },
};

const time = (value: string) =>
  new Date(value).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

function TransferCard({
  transfer,
  userId,
  isAdmin,
  busy,
  onDecide,
}: {
  transfer: FacilityTransfer;
  userId?: string;
  isAdmin: boolean;
  busy: boolean;
  onDecide: (action: 'accept' | 'reject' | 'cancel') => void;
}) {
  const status = statuses[transfer.status];
  const pending = transfer.status === 'PENDING';
  const canAnswer = pending && (isAdmin || transfer.toAccountId === userId);
  const canCancel = pending && (isAdmin || transfer.fromAccountId === userId);
  return (
    <li className="border-border space-y-2 rounded-xl border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-medium">
          {transfer.fromName}
          <ArrowRight size={14} aria-hidden className="text-muted-foreground" />
          {transfer.toName}
        </p>
        <Badge tone={status.tone}>{status.label}</Badge>
      </div>
      <p className="text-muted-foreground text-xs">
        {transfer.facilities.length.toLocaleString('vi-VN')} cơ sở ·{' '}
        {transfer.batchName} · {time(transfer.createdAt)}
        {transfer.decidedByName &&
          transfer.decidedAt &&
          ` · ${transfer.decidedByName} xử lý lúc ${time(transfer.decidedAt)}`}
      </p>
      <p className="line-clamp-2 text-xs">
        {transfer.facilities.map(({ name }) => name).join(', ')}
      </p>
      {transfer.note && (
        <p className="text-muted-foreground text-xs italic">
          “{transfer.note}”
        </p>
      )}
      {(canAnswer || canCancel) && (
        <div className="flex justify-end gap-2 pt-1">
          {canCancel && !canAnswer && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onDecide('cancel')}
              className="border-border hover:bg-muted h-8 rounded-lg border px-3 text-xs font-medium"
            >
              Hủy yêu cầu
            </button>
          )}
          {canAnswer && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => onDecide('reject')}
                className="h-8 rounded-lg border border-rose-200 px-3 text-xs font-medium text-rose-700 hover:bg-rose-50"
              >
                Từ chối
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onDecide('accept')}
                className="h-8 rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white hover:bg-emerald-700"
              >
                Đồng ý nhận
              </button>
            </>
          )}
        </div>
      )}
    </li>
  );
}

export function TransferInbox({ onChanged }: { onChanged: () => void }) {
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin = user?.role === Role.ADMIN;
  const transfers = useResource('facility-transfers', transferApi.list);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const list = transfers.data ?? [];
  const waiting = list.filter(
    (transfer) =>
      transfer.status === 'PENDING' &&
      (isAdmin || transfer.toAccountId === user?.accountId),
  ).length;

  async function decide(
    transfer: FacilityTransfer,
    action: 'accept' | 'reject' | 'cancel',
  ) {
    setBusy(true);
    try {
      await transferApi.decide(transfer.id, action);
      toast.success({
        title:
          action === 'accept'
            ? 'Đã nhận cơ sở'
            : action === 'reject'
              ? 'Đã từ chối'
              : 'Đã hủy yêu cầu',
        message: `${transfer.facilities.length} cơ sở`,
      });
      transfers.retry();
      if (action === 'accept') onChanged();
    } catch {
      transfers.retry();
    } finally {
      setBusy(false);
    }
  }

  const pending = list.filter(({ status }) => status === 'PENDING');
  const history = list.filter(({ status }) => status !== 'PENDING');

  return (
    <>
      <button
        type="button"
        onClick={() => {
          transfers.retry();
          setOpen(true);
        }}
        className="border-border bg-background hover:bg-muted relative inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium shadow-sm"
      >
        <Inbox size={16} aria-hidden />
        Yêu cầu điều chuyển
        {waiting > 0 && (
          <span className="bg-primary flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold text-white">
            {waiting}
          </span>
        )}
      </button>
      <Modal
        open={open}
        title="Yêu cầu điều chuyển cơ sở"
        maxWidth="max-w-2xl"
        onClose={() => setOpen(false)}
      >
        <div className="space-y-5">
          <section className="space-y-2">
            <h3 className="text-sm font-semibold">
              Đang chờ ({pending.length})
            </h3>
            {pending.length ? (
              <ul className="space-y-2">
                {pending.map((transfer) => (
                  <TransferCard
                    key={transfer.id}
                    transfer={transfer}
                    userId={user?.accountId}
                    isAdmin={isAdmin}
                    busy={busy}
                    onDecide={(action) => void decide(transfer, action)}
                  />
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground rounded-lg border border-dashed py-6 text-center text-sm">
                Không có yêu cầu nào đang chờ.
              </p>
            )}
          </section>
          {history.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-sm font-semibold">Gần đây</h3>
              <ul className="space-y-2">
                {history.map((transfer) => (
                  <TransferCard
                    key={transfer.id}
                    transfer={transfer}
                    userId={user?.accountId}
                    isAdmin={isAdmin}
                    busy={busy}
                    onDecide={() => undefined}
                  />
                ))}
              </ul>
            </section>
          )}
        </div>
      </Modal>
    </>
  );
}
