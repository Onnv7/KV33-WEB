import { useState } from 'react';
import {
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { useToast } from '@/shared/toast/use-toast';
import { choiceClass, inputClass } from '@/shared/ui/form-classes';
import { LeaveGuardModal } from '@/shared/ui/leave-guard-modal';
import { Modal } from '@/shared/ui/modal';
import { notifyApi } from '../notify.api';
import { reminderKinds, reminderLabels } from '../notify.constants';
import { validateReminders } from '../notify-domain';
import type { NotifyLink, Reminder } from '../types/notify.types';
import { useNotifyAction } from '../use-notify-action';
import { useConfigurationDraft } from './configuration-leave-guard';
import { NotifyError } from './notify-form-controls';

const fallbackTimes = {
  schedule: '06:30',
  pending: '17:30',
  daily_stats: '18:00',
  word_report: '00:00',
};

function ReminderFields({
  reminder,
  disabled,
  onChange,
}: {
  reminder: Reminder;
  disabled: boolean;
  onChange: (reminder: Reminder) => void;
}) {
  const { kind, enabled, time, daysBefore } = reminder;
  const title = reminderLabels[kind];

  return (
    <div className="border-border flex flex-wrap items-center gap-x-3 gap-y-2 border-b py-3 text-sm last:border-b-0">
      <label className="flex min-w-48 flex-1 items-center gap-2">
        <input
          type="checkbox"
          className={choiceClass}
          checked={enabled}
          disabled={disabled}
          onChange={(event) =>
            onChange({ ...reminder, enabled: event.target.checked })
          }
        />
        {title}
      </label>
      {kind === 'word_report' ? (
        <span className="text-muted-foreground">Khi tạo báo cáo</span>
      ) : (
        <div className="w-32">
          <input
            type="time"
            aria-label={`Giờ nhắc ${title}`}
            className={inputClass() + ' h-8'}
            value={time}
            disabled={disabled}
            onChange={(event) =>
              onChange({ ...reminder, time: event.target.value })
            }
          />
        </div>
      )}
      {kind === 'schedule' && (
        <label className="flex items-center gap-1 whitespace-nowrap">
          trước
          <span className="w-16">
            <input
              type="number"
              min={0}
              max={7}
              aria-label="Số ngày nhắc trước lịch"
              className={inputClass() + ' h-8 px-2'}
              value={Number.isNaN(daysBefore) ? '' : daysBefore}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...reminder,
                  daysBefore: event.target.valueAsNumber,
                })
              }
            />
          </span>
          ngày
        </label>
      )}
    </div>
  );
}

export function ReminderModal({
  link,
  onClose,
  onSaved,
}: {
  link: NotifyLink;
  onClose: () => void;
  onSaved: (link: NotifyLink) => void;
}) {
  const [draft, setDraft] = useState(link.reminders);
  const [confirmClose, setConfirmClose] = useState(false);
  const action = useNotifyAction();
  const toast = useToast();
  const dirty = draft !== link.reminders;
  useConfigurationDraft(dirty, save);

  function update(reminder: Reminder) {
    action.setError('');
    setDraft((current) => [
      ...current.filter(({ kind }) => kind !== reminder.kind),
      reminder,
    ]);
  }

  function requestClose() {
    if (action.busy) return;
    if (dirty) setConfirmClose(true);
    else onClose();
  }

  async function save() {
    const error = validateReminders(draft);
    if (error) {
      action.setError(error);
      return false;
    }
    const success = await action.run(async () => {
      onSaved(await notifyApi.saveReminders(link.id, draft));
    }, 'Không lưu được lịch nhắc. Vui lòng thử lại.');
    if (success) toast.success({ message: 'Đã lưu lịch nhắc.' });
    return success;
  }

  return (
    <>
      <Modal
        open
        onClose={requestClose}
        closeOnEscape={!confirmClose}
        title={`Lịch nhắc của ${link.accountName}`}
        maxWidth="max-w-lg"
        fitContent
      >
        <div className="space-y-3">
          <div>
            {reminderKinds.map((kind) => (
              <ReminderFields
                key={kind}
                reminder={
                  draft.find((item) => item.kind === kind) ?? {
                    kind,
                    enabled: false,
                    time: fallbackTimes[kind],
                    daysBefore: 0,
                  }
                }
                disabled={action.busy}
                onChange={update}
              />
            ))}
          </div>
          <NotifyError message={action.error} />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className={secondaryButton}
              disabled={action.busy}
              onClick={requestClose}
            >
              Hủy
            </button>
            <button
              type="button"
              className={primaryButton}
              disabled={!dirty || action.busy}
              onClick={() => void save()}
            >
              {action.busy ? 'Đang lưu…' : 'Lưu'}
            </button>
          </div>
        </div>
      </Modal>
      <LeaveGuardModal
        open={confirmClose}
        busy={action.busy}
        error={action.error}
        onStay={() => setConfirmClose(false)}
        onDiscard={onClose}
        onSave={() => {
          setConfirmClose(false);
          void save();
        }}
      />
    </>
  );
}
