import { useState } from 'react';
import { Clock } from 'lucide-react';
import { Modal } from '@/shared/ui/modal';
import TextInput from '@/shared/ui/text-input';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import { reportDate, vietnamTime } from '../date-ranges';
import { useReportAction } from '../hooks/use-report-action';
import { reportService } from '../report.service';
import type { ReportWindow, WindowTimes } from '../types/report.types';
import { LoadError, primaryButton, secondaryButton } from './report-controls';

export function WindowBar({
  data,
  error,
  isAdmin,
  refresh,
}: {
  data?: ReportWindow;
  error: boolean;
  isAdmin: boolean;
  refresh: () => void;
}) {
  const [initialTimes, setInitialTimes] = useState<WindowTimes | null>(null);
  const next = data ? new Date(data.nextChangeAt) : null;
  const knownTime = next && Number.isFinite(next.getTime()) ? next : null;
  const nextDay = knownTime && todayInVietnam(knownTime) !== todayInVietnam();
  const dayLabel = knownTime
    ? reportDate(knownTime.toISOString()).slice(0, 5)
    : '';
  return (
    <div className="border-border bg-card flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2">
      {error ? (
        <LoadError retry={refresh}>Không tải được giờ nhập báo cáo.</LoadError>
      ) : (
        <p
          role="status"
          className="flex items-center gap-2 text-sm font-medium"
        >
          <Clock
            size={17}
            aria-hidden
            className={
              data?.isOpen ? 'text-emerald-600' : 'text-muted-foreground'
            }
          />
          {!data
            ? 'Đang tải giờ nhập báo cáo…'
            : data.isOpen
              ? `Đang mở nhập báo cáo${knownTime ? `, khóa lúc ${vietnamTime(knownTime)}${nextDay ? ` ngày ${dayLabel}` : ''}` : ''}`
              : `Đã khóa nhập báo cáo${knownTime ? `, mở lại lúc ${vietnamTime(knownTime)} ngày ${dayLabel}` : ''}`}
        </p>
      )}
      {isAdmin && (
        <button
          type="button"
          disabled={!data}
          onClick={() => {
            if (data)
              setInitialTimes({
                openTime: data.openTime,
                lockTime: data.lockTime,
              });
          }}
          className={secondaryButton}
        >
          Giờ nhập báo cáo
        </button>
      )}
      {initialTimes && isAdmin && (
        <WindowEditor
          initialTimes={initialTimes}
          isOpen={data?.isOpen}
          onClose={() => setInitialTimes(null)}
          onSaved={() => {
            setInitialTimes(null);
            refresh();
          }}
        />
      )}
    </div>
  );
}

function WindowEditor({
  initialTimes,
  isOpen,
  onClose,
  onSaved,
}: {
  initialTimes: WindowTimes;
  isOpen?: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [times, setTimes] = useState(initialTimes);
  const { busy, run } = useReportAction(onSaved);
  const valid = Boolean(
    times.openTime && times.lockTime && times.openTime < times.lockTime,
  );
  return (
    <Modal
      open
      title="Giờ nhập báo cáo"
      maxWidth="max-w-md"
      fitContent
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (valid)
            void run(
              () => reportService.setWindow(times),
              'Đã lưu giờ nhập báo cáo',
            );
        }}
      >
        <fieldset disabled={busy} className="grid grid-cols-2 gap-3">
          <TextInput
            id="report-open-time"
            variant="compact"
            required
            type="time"
            label="Giờ mở"
            value={times.openTime}
            onChange={(event) =>
              setTimes({ ...times, openTime: event.target.value })
            }
          />
          <TextInput
            id="report-lock-time"
            variant="compact"
            required
            type="time"
            label="Giờ khóa"
            value={times.lockTime}
            onChange={(event) =>
              setTimes({ ...times, lockTime: event.target.value })
            }
          />
        </fieldset>
        {!valid && (
          <p role="alert" className="text-destructive text-sm">
            Giờ mở phải trước giờ khóa.
          </p>
        )}
        <p className="text-muted-foreground text-sm">
          Giờ hiển thị theo giờ Việt Nam. Thay đổi thủ công có hiệu lực đến mốc
          tự động tiếp theo.
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            disabled={busy || isOpen === undefined}
            className={secondaryButton}
            onClick={() => {
              if (isOpen !== undefined)
                void run(
                  () => reportService.setManual(!isOpen),
                  isOpen ? 'Đã khóa nhập báo cáo' : 'Đã mở nhập báo cáo',
                );
            }}
          >
            {isOpen === undefined
              ? 'Đang tải…'
              : isOpen
                ? 'Khóa nhập ngay'
                : 'Mở nhập ngay'}
          </button>
          <button
            type="submit"
            disabled={busy || !valid}
            className={primaryButton}
          >
            {busy ? 'Đang lưu…' : 'Lưu'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
