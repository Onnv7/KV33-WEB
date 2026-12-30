'use client';

import { useState } from 'react';
import { Plus, Send, Trash2 } from 'lucide-react';
import {
  filterPanel,
  LoadError,
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { useReportAction } from '@/features/daily-report/hooks/use-report-action';
import { useLeaveGuard } from '@/shared/hooks/use-leave-guard';
import { useResource } from '@/shared/hooks/use-resource';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { LeaveGuardModal } from '@/shared/ui/leave-guard-modal';
import TextInput from '@/shared/ui/text-input';
import {
  settingsApi,
  type FiguresReminder,
  type FiguresReminderOutcome,
} from '../settings.api';

const maxTimes = 4;
const savedMessage = 'Đã lưu cài đặt nhắc số liệu ngày.';

const skipMessages = {
  locked: 'Đang khóa nhập báo cáo nên không gửi tin nào.',
  weekend: 'Hôm nay là cuối tuần nên không gửi tin nào.',
};

function outcomeText({ sent, failed, skipped }: FiguresReminderOutcome) {
  if (skipped) return skipMessages[skipped];
  return failed
    ? `Đã gửi ${sent} tin nhắn, ${failed} tin bị lỗi.`
    : `Đã gửi ${sent} tin nhắn.`;
}

function Toggle({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full border transition disabled:cursor-default disabled:opacity-50 ${checked ? 'border-primary bg-primary' : 'border-border bg-muted'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`}
        />
      </button>
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export default function FiguresReminderSettings() {
  const { data, error, loading, retry } = useResource(
    'settings:figures-reminder',
    settingsApi.figuresReminder,
  );
  const [saved, setSaved] = useState<FiguresReminder>();
  const [draft, setDraft] = useState<FiguresReminder | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [outcome, setOutcome] = useState('');
  const { busy, run } = useReportAction(() => {}, savedMessage);
  const sending = useReportAction(
    () => {},
    'Xem số tin đã gửi bên dưới nút Gửi thử.',
  );
  const stored = saved ?? data;
  const values = draft ?? stored;
  const dirty = Boolean(
    draft && stored && JSON.stringify(draft) !== JSON.stringify(stored),
  );
  const valid = Boolean(
    values &&
    values.times.every(Boolean) &&
    (!values.enabled || values.times.length),
  );
  const leaveGuard = useLeaveGuard(dirty);

  function change(changes: Partial<FiguresReminder>) {
    if (values) setDraft({ ...values, ...changes });
  }

  function save(after?: () => void) {
    if (!draft || !valid) return;
    void run(async () => {
      setSaved(await settingsApi.saveFiguresReminder(draft));
      setDraft(null);
      after?.();
    }, 'Đã lưu cài đặt');
  }

  async function sendNow() {
    await sending.run(async () => {
      setOutcome('');
      setOutcome(outcomeText(await settingsApi.runFiguresReminder()));
    }, 'Đã chạy gửi thử');
    setConfirming(false);
  }

  if (loading)
    return (
      <p role="status" className="text-sm">
        Đang tải cài đặt…
      </p>
    );
  if (error || !values)
    return (
      <LoadError retry={retry}>
        Không tải được cài đặt nhắc số liệu ngày.
      </LoadError>
    );

  return (
    <div className="max-w-2xl space-y-3">
      <form
        className={filterPanel}
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <h2 className="font-semibold">Nhắc nhập Số liệu ngày qua Zalo</h2>
        <p className="text-muted-foreground text-sm">
          Đến giờ nhắc, cán bộ đã liên kết Zalo mà chưa nhập Số liệu ngày sẽ
          nhận tin nhắn. Không gửi khi đang khóa nhập báo cáo. Theo giờ Việt
          Nam.
        </p>
        <Toggle
          label="Bật nhắc tự động"
          checked={values.enabled}
          disabled={busy}
          onChange={(enabled) => change({ enabled })}
        />
        <fieldset disabled={busy} className="space-y-2">
          <legend className="mb-1.5 text-sm font-medium">
            Giờ nhắc (tối đa {maxTimes})
          </legend>
          {values.times.map((time, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="w-40">
                <TextInput
                  id={`figures-reminder-time-${index}`}
                  aria-label={`Giờ nhắc ${index + 1}`}
                  variant="compact"
                  type="time"
                  required
                  value={time}
                  onChange={(event) =>
                    change({
                      times: values.times.map((item, position) =>
                        position === index ? event.target.value : item,
                      ),
                    })
                  }
                />
              </div>
              <button
                type="button"
                aria-label={`Xóa giờ nhắc ${index + 1}`}
                className={secondaryButton}
                onClick={() =>
                  change({
                    times: values.times.filter(
                      (_, position) => position !== index,
                    ),
                  })
                }
              >
                <Trash2 size={16} aria-hidden />
              </button>
            </div>
          ))}
          <button
            type="button"
            disabled={values.times.length >= maxTimes}
            className={secondaryButton}
            onClick={() => change({ times: [...values.times, ''] })}
          >
            <Plus size={16} aria-hidden />
            Thêm giờ
          </button>
        </fieldset>
        <Toggle
          label="Bỏ qua thứ Bảy, Chủ nhật"
          checked={values.skipWeekends}
          disabled={busy}
          onChange={(skipWeekends) => change({ skipWeekends })}
        />
        <Toggle
          label="Gửi thêm bản tổng hợp cho quản trị viên"
          checked={values.adminSummary}
          disabled={busy}
          onChange={(adminSummary) => change({ adminSummary })}
        />
        {values.enabled && !values.times.length && (
          <p role="alert" className="text-destructive text-sm">
            Thêm ít nhất một giờ nhắc trước khi bật.
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            disabled={dirty || busy || sending.busy}
            title={dirty ? 'Lưu thay đổi trước khi gửi thử' : undefined}
            className={secondaryButton}
            onClick={() => setConfirming(true)}
          >
            <Send size={16} aria-hidden />
            Gửi thử ngay
          </button>
          <button
            type="submit"
            disabled={busy || !dirty || !valid}
            className={primaryButton}
          >
            {busy ? 'Đang lưu…' : 'Lưu'}
          </button>
        </div>
        {outcome && (
          <p role="status" className="text-sm font-medium">
            {outcome}
          </p>
        )}
      </form>
      <ConfirmModal
        open={confirming}
        title="Gửi tin nhắc ngay?"
        confirmLabel="Gửi ngay"
        loadingLabel="Đang gửi…"
        isLoading={sending.busy}
        onClose={() => setConfirming(false)}
        onConfirm={() => void sendNow()}
      >
        Tin nhắn Zalo thật sẽ được gửi tới các cán bộ chưa nhập Số liệu ngày hôm
        nay
        {values.adminSummary ? ' và bản tổng hợp tới quản trị viên' : ''}.
      </ConfirmModal>
      <LeaveGuardModal
        open={Boolean(leaveGuard.target)}
        busy={busy}
        canSave={valid}
        onStay={leaveGuard.stay}
        onDiscard={leaveGuard.leave}
        onSave={() => save(leaveGuard.leave)}
      />
    </div>
  );
}
