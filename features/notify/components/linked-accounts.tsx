import { useState } from 'react';
import {
  LoadError,
  filterPanel,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { roleLabels, roleTones } from '@/shared/constants/enum.constant';
import { useToast } from '@/shared/toast/use-toast';
import { Badge } from '@/shared/ui/badge';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import DataTable from '@/shared/ui/data-table/data-table';
import type { ColumnDef } from '@/shared/ui/data-table/data-table.types';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import { notifyApi } from '../notify.api';
import { summarizeReminders } from '../notify-domain';
import type { NotifyLink } from '../types/notify.types';
import { useNotifyAction } from '../use-notify-action';
import { LinkActions } from './link-actions';
import { NotifyError } from './notify-form-controls';
import { ReminderModal } from './reminder-modal';
import { SendTestModal } from './send-test-modal';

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
  const [editing, setEditing] = useState<NotifyLink>();
  const [unlink, setUnlink] = useState<NotifyLink>();
  const [test, setTest] = useState<NotifyLink>();
  const unlinkAction = useNotifyAction();
  const toast = useToast();

  async function remove() {
    if (!unlink) return;
    if (
      await unlinkAction.run(
        () => notifyApi.removeLink(unlink.id),
        'Không gỡ được liên kết. Vui lòng thử lại.',
      )
    ) {
      onRemoved(unlink.id);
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
      id: 'reminders',
      header: 'Nhắc',
      cell: ({ reminders }) => summarizeReminders(reminders) || 'Chưa bật',
    },
    {
      id: 'actions',
      header: 'Thao tác',
      hideable: false,
      cell: (link) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label={`Sửa lịch nhắc của ${link.accountName}`}
            className={secondaryButton + ' h-8'}
            onClick={() => setEditing(link)}
          >
            Sửa nhắc
          </button>
          <LinkActions
            name={link.accountName}
            disabled={false}
            onTest={() => setTest(link)}
            onUnlink={() => {
              unlinkAction.setError('');
              setUnlink(link);
            }}
          />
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
      {editing && (
        <ReminderModal
          link={editing}
          onClose={() => setEditing(undefined)}
          onSaved={(link) => {
            onSaved(link);
            setEditing(undefined);
          }}
        />
      )}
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
