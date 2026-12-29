'use client';

import { useCallback, useState } from 'react';
import { useLeaveGuard } from '@/shared/hooks/use-leave-guard';
import { LeaveGuardModal } from '@/shared/ui/leave-guard-modal';
import TextInput from '@/shared/ui/text-input';
import { useReportAction } from '../hooks/use-report-action';
import { useReportWindow } from '../hooks/use-report-window';
import { reportService } from '../report.service';
import type { WindowTimes } from '../types/report.types';
import { filterPanel, primaryButton, secondaryButton } from './report-controls';
import { WindowBar } from './report-window';

export default function ReportWindowSettings() {
  const [version, setVersion] = useState(0);
  const [draft, setDraft] = useState<WindowTimes | null>(null);
  const refresh = useCallback(() => setVersion((current) => current + 1), []);
  const { data, error } = useReportWindow(`settings:${version}`, refresh);
  const { busy, run } = useReportAction(refresh);
  const times = draft ??
    data ?? {
      openTime: '',
      lockTime: '',
    };
  const loaded = Boolean(draft ?? data);
  const valid = Boolean(
    times.openTime && times.lockTime && times.openTime < times.lockTime,
  );
  const dirty = Boolean(
    draft &&
    data &&
    (draft.openTime !== data.openTime || draft.lockTime !== data.lockTime),
  );
  const leaveGuard = useLeaveGuard(dirty);

  function change(field: keyof WindowTimes, value: string) {
    const { openTime, lockTime } = times;
    setDraft({ openTime, lockTime, [field]: value });
  }

  return (
    <div className="max-w-2xl space-y-3">
      <WindowBar data={data} error={error} refresh={refresh}>
        <button
          type="button"
          disabled={busy || !data}
          className={secondaryButton}
          onClick={() => {
            if (data)
              void run(
                () => reportService.setManual(!data.isOpen),
                data.isOpen ? 'Đã khóa nhập báo cáo' : 'Đã mở nhập báo cáo',
              );
          }}
        >
          {!data
            ? 'Đang tải…'
            : data.isOpen
              ? 'Khóa nhập ngay'
              : 'Mở nhập ngay'}
        </button>
      </WindowBar>
      <form
        className={filterPanel}
        onSubmit={(event) => {
          event.preventDefault();
          if (!draft || !valid) return;
          void run(async () => {
            await reportService.setWindow(draft);
            setDraft(null);
          }, 'Đã lưu giờ nhập báo cáo');
        }}
      >
        <h2 className="font-semibold">Giờ nhập báo cáo hằng ngày</h2>
        <fieldset
          disabled={busy || !loaded}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          <TextInput
            id="report-open-time"
            variant="compact"
            required
            type="time"
            label="Giờ mở"
            value={times.openTime}
            onChange={(event) => change('openTime', event.target.value)}
          />
          <TextInput
            id="report-lock-time"
            variant="compact"
            required
            type="time"
            label="Giờ khóa"
            value={times.lockTime}
            onChange={(event) => change('lockTime', event.target.value)}
          />
        </fieldset>
        {loaded && !valid && (
          <p role="alert" className="text-destructive text-sm">
            Giờ mở phải trước giờ khóa.
          </p>
        )}
        <p className="text-muted-foreground text-sm">
          Theo giờ Việt Nam. Mở hoặc khóa thủ công có hiệu lực đến mốc tự động
          tiếp theo; lưu giờ mới sẽ quay về chế độ tự động.
        </p>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy || !draft || !valid}
            className={primaryButton}
          >
            {busy ? 'Đang lưu…' : 'Lưu'}
          </button>
        </div>
      </form>
      <LeaveGuardModal
        open={Boolean(leaveGuard.target)}
        busy={busy}
        canSave={valid}
        onStay={leaveGuard.stay}
        onDiscard={leaveGuard.leave}
        onSave={() => {
          if (!draft || !valid) return;
          void run(async () => {
            await reportService.setWindow(draft);
            setDraft(null);
            leaveGuard.leave();
          }, 'Đã lưu giờ nhập báo cáo');
        }}
      />
    </div>
  );
}
