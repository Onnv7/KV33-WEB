import { useState } from 'react';
import {
  LoadError,
  filterPanel,
  primaryButton,
} from '@/features/daily-report/components/report-controls';
import { roleLabels, roleTones } from '@/shared/constants/enum.constant';
import { useToast } from '@/shared/toast/use-toast';
import { Badge } from '@/shared/ui/badge';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import DataTable from '@/shared/ui/data-table/data-table';
import type { ColumnDef } from '@/shared/ui/data-table/data-table.types';
import { choiceClass, inputClass } from '@/shared/ui/form-classes';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import { notifyApi } from '../notify.api';
import {
  formatNotifyDate,
  reminderKinds,
  reminderLabels,
} from '../notify.constants';
import { validateReminders } from '../notify-domain';
import type { NotifyLink, Reminder } from '../types/notify.types';
import { useNotifyAction } from '../use-notify-action';
import { LinkActions } from './link-actions';
import { NotifyError } from './notify-form-controls';
import { SendTestModal } from './send-test-modal';

function ReminderFields({
  reminder,
  name,
  disabled,
  onChange,
}: {
  reminder: Reminder;
  name: string;
  disabled: boolean;
  onChange: (reminder: Reminder) => void;
}) {
  const { kind, enabled, time, daysBefore } = reminder;
  const title = `${reminderLabels[kind]} của ${name}`;

  return (
    <div className="space-y-1.5 text-sm">
      <label className="flex items-center gap-1.5">
        <input
          type="checkbox"
          className={choiceClass}
          aria-label={`Bật ${title}`}
          checked={enabled}
          disabled={disabled}
          onChange={(event) =>
            onChange({ ...reminder, enabled: event.target.checked })
          }
        />
        {kind === 'word_report' ? 'Khi tạo báo cáo' : 'Bật'}
      </label>
      {kind !== 'word_report' && (
        <input
          type="time"
          aria-label={`Giờ nhắc ${title}`}
          className={inputClass() + ' h-8 min-w-24'}
          value={time}
          disabled={disabled}
          onChange={(event) =>
            onChange({ ...reminder, time: event.target.value })
          }
        />
      )}
      {kind === 'schedule' && (
        <label className="flex items-center gap-1 whitespace-nowrap">
          trước
          <input
            type="number"
            min={0}
            max={7}
            aria-label={`Số ngày nhắc trước lịch của ${name}`}
            className={inputClass() + ' h-8 w-14 px-2'}
            value={Number.isNaN(daysBefore) ? '' : daysBefore}
            disabled={disabled}
            onChange={(event) =>
              onChange({ ...reminder, daysBefore: event.target.valueAsNumber })
            }
          />
          ngày
        </label>
      )}
    </div>
  );
}

const fallbackTimes = {
  schedule: '06:30',
  pending: '17:30',
  daily_stats: '18:00',
  word_report: '00:00',
};

export function LinkedAccounts({
  links,
  loading,
  error,
  retry,
  onSaved,
  onRemoved,
  onLogChanged,
}: {
  links: NotifyLink[];
  loading: boolean;
  error: boolean;
  retry: () => void;
  onSaved: (link: NotifyLink) => void;
  onRemoved: (id: string) => void;
  onLogChanged: () => void;
}) {
  const [drafts, setDrafts] = useState<Record<string, Reminder[]>>({});
  const [activeId, setActiveId] = useState('');
  const [unlink, setUnlink] = useState<NotifyLink>();
  const [test, setTest] = useState<NotifyLink>();
  const saveAction = useNotifyAction();
  const unlinkAction = useNotifyAction();
  const toast = useToast();

  function clearDraft(id: string) {
    setDrafts((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  }

  function update(link: NotifyLink, reminder: Reminder) {
    setDrafts((current) => {
      const reminders = current[link.id] ?? link.reminders;
      return {
        ...current,
        [link.id]: [
          ...reminders.filter(({ kind }) => kind !== reminder.kind),
          reminder,
        ],
      };
    });
  }

  async function save(link: NotifyLink) {
    const reminders = drafts[link.id];
    if (!reminders) return;
    setActiveId(link.id);
    const error = validateReminders(reminders);
    if (error) {
      saveAction.setError(error);
      return;
    }
    if (
      await saveAction.run(async () => {
        onSaved(await notifyApi.saveReminders(link.id, reminders));
        clearDraft(link.id);
      }, 'Không lưu được lịch nhắc. Vui lòng thử lại.')
    ) {
      toast.success({ message: 'Đã lưu lịch nhắc.' });
    }
  }

  async function remove() {
    if (!unlink) return;
    if (
      await unlinkAction.run(
        () => notifyApi.removeLink(unlink.id),
        'Không gỡ được liên kết. Vui lòng thử lại.',
      )
    ) {
      onRemoved(unlink.id);
      clearDraft(unlink.id);
      setUnlink(undefined);
      onLogChanged();
      toast.success({ message: 'Đã gỡ liên kết Zalo.' });
    }
  }

  const columns: ColumnDef<NotifyLink>[] = [
    {
      id: 'account',
      header: 'Tài khoản',
      cell: (link) => (
        <div className="min-w-28">
          <div className="font-medium">{link.accountName}</div>
          <div className="text-muted-foreground text-xs">{link.username}</div>
        </div>
      ),
    },
    {
      id: 'role',
      header: 'Vai trò',
      cell: ({ role }) => (
        <Badge tone={roleTones[role]}>{roleLabels[role] ?? role}</Badge>
      ),
    },
    {
      id: 'displayName',
      header: 'Tên Zalo',
      cell: ({ displayName }) => displayName ?? '—',
    },
    {
      id: 'linkedAt',
      header: 'Ngày liên kết',
      cell: ({ linkedAt }) => formatNotifyDate(linkedAt),
    },
    ...reminderKinds.map((kind): ColumnDef<NotifyLink> => ({
      id: kind,
      header: reminderLabels[kind],
      cell: (link) => {
        const reminder = (drafts[link.id] ?? link.reminders).find(
          (item) => item.kind === kind,
        ) ?? { kind, enabled: false, time: fallbackTimes[kind], daysBefore: 0 };
        return (
          <ReminderFields
            reminder={reminder}
            name={link.accountName}
            disabled={saveAction.busy && activeId === link.id}
            onChange={(value) => update(link, value)}
          />
        );
      },
    })),
    {
      id: 'actions',
      header: 'Thao tác',
      hideable: false,
      cell: (link) => (
        <div className="min-w-36 space-y-1.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={`Lưu lịch nhắc của ${link.accountName}`}
              className={primaryButton + ' h-8'}
              disabled={!drafts[link.id] || saveAction.busy}
              onClick={() => void save(link)}
            >
              {saveAction.busy && activeId === link.id ? 'Đang lưu…' : 'Lưu'}
            </button>
            <LinkActions
              name={link.accountName}
              disabled={saveAction.busy && activeId === link.id}
              onTest={() => setTest(link)}
              onUnlink={() => {
                unlinkAction.setError('');
                setUnlink(link);
              }}
            />
          </div>
          {activeId === link.id && <NotifyError message={saveAction.error} />}
        </div>
      ),
    },
  ];

  return (
    <div className={filterPanel}>
      <SectionTitleForm title="Người đã liên kết">
        {error ? (
          <LoadError retry={retry}>
            Không tải được danh sách liên kết.
          </LoadError>
        ) : (
          <DataTable
            tableId="notify-zalo-links"
            columns={columns}
            data={links}
            loading={loading}
            getRowId={(link) => link.id}
            emptyMessage="Chưa có người liên kết Zalo."
          />
        )}
      </SectionTitleForm>
      <ConfirmModal
        open={Boolean(unlink)}
        title="Gỡ liên kết Zalo?"
        confirmLabel="Gỡ liên kết"
        loadingLabel="Đang gỡ…"
        isLoading={unlinkAction.busy}
        onClose={() => setUnlink(undefined)}
        onConfirm={() => void remove()}
      >
        <p>
          Gỡ liên kết Zalo của <strong>{unlink?.accountName}</strong> và xóa
          lịch nhắc đã thiết lập cho tài khoản này?
        </p>
        <NotifyError message={unlinkAction.error} />
      </ConfirmModal>
      {test && (
        <SendTestModal
          link={test}
          onClose={() => setTest(undefined)}
          onSent={onLogChanged}
        />
      )}
    </div>
  );
}
