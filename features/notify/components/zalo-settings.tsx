'use client';

import { useState } from 'react';
import {
  LoadError,
  filterPanel,
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { useLeaveGuard } from '@/shared/hooks/use-leave-guard';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { choiceClass } from '@/shared/ui/form-classes';
import { LeaveGuardModal } from '@/shared/ui/leave-guard-modal';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import TextInput from '@/shared/ui/text-input';
import { notifyApi } from '../notify.api';
import { formatNotifyDate } from '../notify.constants';
import { settingsPayload, type SettingsDraft } from '../notify-domain';
import type { NotifySettings } from '../types/notify.types';
import { useNotifyAction } from '../use-notify-action';
import { NotifyError } from './notify-form-controls';
import { SendTestModal } from './send-test-modal';

function toDraft(settings: NotifySettings): SettingsDraft {
  return {
    token: '',
    enabled: settings.enabled,
    mode: settings.mode,
    webhookBaseUrl: settings.webhookBaseUrl ?? '',
  };
}

function validWebhookBase(value: string | undefined) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash
    );
  } catch {
    return false;
  }
}

function SettingsEditor({ initial }: { initial: NotifySettings }) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(() => toDraft(initial));
  const [verification, setVerification] = useState<{
    token: string;
    botName: string;
  }>();
  const [confirm, setConfirm] = useState<{ leave: boolean }>();
  const [testOpen, setTestOpen] = useState(false);
  const saveAction = useNotifyAction();
  const verifyAction = useNotifyAction();
  const toast = useToast();
  const input = settingsPayload(draft);
  const savedInput = settingsPayload(toDraft(saved));
  const dirty = JSON.stringify(input) !== JSON.stringify(savedInput);
  const guard = useLeaveGuard(dirty);
  const busy = saveAction.busy || verifyAction.busy;
  const botName =
    verification?.token === (input.token ?? '') ? verification.botName : null;
  const sameWebhook =
    input.webhookBaseUrl === savedInput.webhookBaseUrl && !input.token;

  function update(fields: Partial<SettingsDraft>) {
    setDraft((current) => ({ ...current, ...fields }));
    saveAction.setError('');
  }

  async function verify() {
    setVerification(undefined);
    await verifyAction.run(async () => {
      const result = await notifyApi.verify(input.token);
      setVerification({ token: input.token ?? '', botName: result.botName });
    }, 'Không xác thực được token Zalo. Vui lòng kiểm tra lại token.');
  }

  async function save(leave: boolean) {
    const success = await saveAction.run(async () => {
      const next = await notifyApi.saveSettings(input);
      setSaved(next);
      setDraft(toDraft(next));
      setVerification(undefined);
    }, 'Không lưu được cài đặt bot. Vui lòng kiểm tra cấu hình và thử lại.');
    if (success) {
      setConfirm(undefined);
      toast.success({ message: 'Đã lưu cài đặt bot Zalo.' });
      if (leave) guard.leave();
    }
  }

  function requestSave(leave: boolean) {
    if (busy || !dirty) return;
    if (input.mode === 'webhook' && !validWebhookBase(input.webhookBaseUrl)) {
      saveAction.setError('Vui lòng nhập địa chỉ HTTPS hợp lệ cho webhook.');
      return;
    }
    if (input.enabled && !saved.hasToken && !input.token) {
      saveAction.setError('Vui lòng nhập token Zalo trước khi bật bot.');
      return;
    }
    if (input.token && saved.hasToken) {
      setConfirm({ leave });
      return;
    }
    void save(leave);
  }

  return (
    <>
      <form
        className={filterPanel}
        onSubmit={(event) => {
          event.preventDefault();
          requestSave(false);
        }}
      >
        <SectionTitleForm title="Cài đặt bot Zalo">
          <div className="flex items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={draft.enabled}
              aria-labelledby="zalo-enabled-label"
              disabled={busy}
              onClick={() => update({ enabled: !draft.enabled })}
              className={`relative h-6 w-11 rounded-full border transition disabled:opacity-50 ${draft.enabled ? 'border-primary bg-primary' : 'border-border bg-muted'}`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-transform ${draft.enabled ? 'translate-x-5' : ''}`}
              />
            </button>
            <span id="zalo-enabled-label" className="text-sm font-medium">
              Bật bot thông báo
            </span>
          </div>
          <div className="space-y-2">
            <p className="text-muted-foreground text-sm">
              Token đã lưu:{' '}
              <span className="font-mono">
                {saved.hasToken ? (saved.tokenMasked ?? '••••••') : 'Chưa có'}
              </span>
            </p>
            <div className="flex flex-wrap items-end gap-2">
              <div className="w-full sm:max-w-md">
                <TextInput
                  id="zalo-token"
                  label={saved.hasToken ? 'Token thay thế' : 'Token Zalo'}
                  type="password"
                  autoComplete="new-password"
                  value={draft.token}
                  disabled={busy}
                  onChange={(event) => {
                    update({ token: event.target.value });
                    setVerification(undefined);
                    verifyAction.setError('');
                  }}
                />
              </div>
              <button
                type="button"
                className={secondaryButton + ' h-10'}
                disabled={busy || (!input.token && !saved.hasToken)}
                onClick={() => void verify()}
              >
                {verifyAction.busy ? 'Đang kiểm tra…' : 'Kiểm tra'}
              </button>
            </div>
            {botName && (
              <p role="status" className="text-sm">
                Tên bot đã xác thực: <strong>{botName}</strong>
              </p>
            )}
            <NotifyError message={verifyAction.error} />
          </div>
          <fieldset disabled={busy} className="space-y-2">
            <legend className="mb-1 text-sm font-medium">
              Cách nhận tin nhắn
            </legend>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="zalo-mode"
                  className={choiceClass}
                  checked={draft.mode === 'polling'}
                  onChange={() =>
                    update({
                      mode: 'polling',
                      webhookBaseUrl: validWebhookBase(input.webhookBaseUrl)
                        ? draft.webhookBaseUrl
                        : '',
                    })
                  }
                />
                Tự hỏi định kỳ
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="zalo-mode"
                  className={choiceClass}
                  checked={draft.mode === 'webhook'}
                  onChange={() => update({ mode: 'webhook' })}
                />
                Webhook
              </label>
            </div>
            {draft.mode === 'webhook' && (
              <div className="space-y-2">
                <div className="max-w-md">
                  <TextInput
                    id="zalo-webhook-base"
                    label="Địa chỉ gốc HTTPS"
                    inputMode="url"
                    placeholder="https://api.example.vn"
                    value={draft.webhookBaseUrl}
                    onChange={(event) =>
                      update({ webhookBaseUrl: event.target.value })
                    }
                  />
                </div>
                <p className="text-muted-foreground text-sm wrap-break-word">
                  URL webhook:{' '}
                  {!draft.enabled ? (
                    'Hiển thị khi bật bot và lưu cài đặt.'
                  ) : sameWebhook && saved.webhookUrl ? (
                    <code className="text-foreground">{saved.webhookUrl}</code>
                  ) : (
                    'Hiển thị sau khi lưu cấu hình webhook.'
                  )}
                </p>
              </div>
            )}
          </fieldset>
          <div className="border-border text-muted-foreground space-y-1 border-t pt-3 text-sm">
            <p>
              Bot: {saved.botName ?? '—'} · Lần hỏi gần nhất:{' '}
              {formatNotifyDate(saved.lastPollAt)} · Lỗi gần nhất:{' '}
              {saved.lastError ?? '—'}
            </p>
            <p>
              Địa chỉ công khai:{' '}
              <strong>
                {saved.publicUrlConfigured ? 'Đã cấu hình' : 'Chưa cấu hình'}
              </strong>
            </p>
            <p className="text-xs">
              {saved.publicUrlConfigured
                ? 'Dùng để mở liên kết báo cáo Word trên điện thoại.'
                : 'Cấu hình PUBLIC_URL trên máy chủ API để người nhận mở được báo cáo Word trên điện thoại.'}
            </p>
          </div>
          <NotifyError message={saveAction.error} />
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className={secondaryButton}
              disabled={busy || !saved.hasToken}
              onClick={() => setTestOpen(true)}
            >
              Gửi thử
            </button>
            <button
              type="submit"
              className={primaryButton}
              disabled={busy || !dirty}
            >
              {saveAction.busy ? 'Đang lưu…' : 'Lưu cài đặt'}
            </button>
          </div>
        </SectionTitleForm>
      </form>
      <LeaveGuardModal
        open={Boolean(guard.target && !confirm)}
        busy={busy}
        error={saveAction.error}
        onStay={guard.stay}
        onDiscard={guard.leave}
        onSave={() => requestSave(true)}
      />
      <ConfirmModal
        open={Boolean(confirm)}
        title="Thay token Zalo?"
        confirmLabel="Thay token"
        loadingLabel="Đang lưu…"
        isLoading={saveAction.busy}
        onClose={() => setConfirm(undefined)}
        onConfirm={() => {
          if (confirm) void save(confirm.leave);
        }}
      >
        <p>
          Thay token sẽ gỡ tất cả liên kết Zalo và lịch nhắc của bot. Người dùng
          sẽ cần liên kết lại.
        </p>
        <NotifyError message={saveAction.error} />
      </ConfirmModal>
      {testOpen && <SendTestModal onClose={() => setTestOpen(false)} />}
    </>
  );
}

export default function ZaloSettings() {
  const settings = useResource('zalo-settings', notifyApi.getSettings);
  if (settings.error)
    return (
      <LoadError retry={settings.retry}>
        Không tải được cài đặt bot Zalo.
      </LoadError>
    );
  if (!settings.data)
    return (
      <p role="status" className="text-sm">
        Đang tải cài đặt bot Zalo…
      </p>
    );
  return <SettingsEditor initial={settings.data} />;
}
