'use client';

import { useEffect, useState } from 'react';
import { Copy } from 'lucide-react';
import {
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { Badge } from '@/shared/ui/badge';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import { notifyApi } from '../notify.api';
import { codeSecondsLeft } from '../notify-domain';
import type { LinkCode, MyZaloLink } from '../types/notify.types';
import { useNotifyAction } from '../use-notify-action';
import { NotifyError } from './notify-form-controls';

function LinkEditor({
  initial,
  confirmOpen,
  onConfirmChange,
}: {
  initial: MyZaloLink;
  confirmOpen: boolean;
  onConfirmChange: (open: boolean) => void;
}) {
  const [link, setLink] = useState(initial);
  const [code, setCode] = useState<LinkCode>();
  const [seconds, setSeconds] = useState(0);
  const action = useNotifyAction();
  const toast = useToast();

  useEffect(() => {
    if (!code) return;
    let active = true;
    let pending = false;

    async function poll() {
      if (pending) return;
      pending = true;
      try {
        const next = await notifyApi.getMyLink();
        if (!active) return;
        setLink(next);
        if (next.linked || !next.enabled) setCode(undefined);
      } catch {
        return;
      } finally {
        pending = false;
      }
    }

    const polling = window.setInterval(() => void poll(), 5000);
    const countdown = window.setInterval(() => {
      const remaining = codeSecondsLeft(code.expiresAt, Date.now());
      setSeconds(remaining);
      if (remaining === 0) {
        window.clearInterval(countdown);
        window.clearInterval(polling);
        void poll();
      }
    }, 1000);

    return () => {
      active = false;
      window.clearInterval(countdown);
      window.clearInterval(polling);
    };
  }, [code]);

  async function createCode() {
    await action.run(async () => {
      const next = await notifyApi.createLinkCode();
      setSeconds(codeSecondsLeft(next.expiresAt, Date.now()));
      setCode(next);
    }, 'Không tạo được mã liên kết Zalo. Vui lòng thử lại.');
  }

  async function copy() {
    if (!code || seconds <= 0) return;
    try {
      await navigator.clipboard.writeText(code.code);
      toast.success({ message: 'Đã sao chép mã liên kết.' });
    } catch {
      action.setError(
        'Không sao chép được mã. Bạn có thể chọn và sao chép mã thủ công.',
      );
    }
  }

  async function unlink() {
    if (
      await action.run(
        () => notifyApi.removeMyLink(),
        'Không gỡ được liên kết Zalo. Vui lòng thử lại.',
      )
    ) {
      setLink((current) => ({ ...current, linked: false, displayName: null }));
      setCode(undefined);
      onConfirmChange(false);
      toast.success({ message: 'Đã gỡ liên kết Zalo.' });
    }
  }

  if (!link.enabled) return null;
  const duration = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <div className="border-border bg-card rounded-xl border p-4">
      <SectionTitleForm title="Liên kết Zalo">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Badge tone={link.linked ? 'emerald' : 'neutral'}>
            {link.linked ? 'Đã liên kết' : 'Chưa liên kết'}
          </Badge>
          {link.linked && link.displayName && <span>{link.displayName}</span>}
        </div>
        {link.linked ? (
          <button
            type="button"
            className={secondaryButton + ' text-destructive'}
            onClick={() => {
              action.setError('');
              onConfirmChange(true);
            }}
          >
            Gỡ liên kết
          </button>
        ) : code && seconds > 0 ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <code className="bg-muted rounded-md px-3 py-1.5 font-mono text-lg font-semibold tracking-wider">
                {code.code}
              </code>
              <button
                type="button"
                className={secondaryButton}
                onClick={() => void copy()}
              >
                <Copy size={15} aria-hidden /> Sao chép mã
              </button>
              <span role="timer" className="text-muted-foreground text-sm">
                Còn {duration}
              </span>
            </div>
            <p className="text-sm">
              Nhắn <code className="font-semibold">/lienket {code.code}</code>{' '}
              cho bot <strong>{link.botName ?? 'Zalo'}</strong>.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {code && (
              <p role="status" className="text-muted-foreground text-sm">
                Mã liên kết đã hết hạn.
              </p>
            )}
            <button
              type="button"
              className={primaryButton}
              disabled={action.busy}
              onClick={() => void createCode()}
            >
              {action.busy
                ? 'Đang lấy mã…'
                : code
                  ? 'Lấy mã mới'
                  : 'Lấy mã liên kết'}
            </button>
          </div>
        )}
        {!confirmOpen && <NotifyError message={action.error} />}
      </SectionTitleForm>
      <ConfirmModal
        open={confirmOpen}
        title="Gỡ liên kết Zalo?"
        confirmLabel="Gỡ liên kết"
        loadingLabel="Đang gỡ…"
        isLoading={action.busy}
        onClose={() => onConfirmChange(false)}
        onConfirm={() => void unlink()}
      >
        <p>
          Gỡ liên kết Zalo sẽ xóa lịch nhắc đã thiết lập cho tài khoản của bạn.
        </p>
        <NotifyError message={action.error} />
      </ConfirmModal>
    </div>
  );
}

export function ProfileZaloLink({
  confirmOpen,
  onConfirmChange,
}: {
  confirmOpen: boolean;
  onConfirmChange: (open: boolean) => void;
}) {
  const link = useResource('profile-zalo-link', notifyApi.getMyLink);
  if (!link.data?.enabled) return null;
  return (
    <LinkEditor
      initial={link.data}
      confirmOpen={confirmOpen}
      onConfirmChange={onConfirmChange}
    />
  );
}
