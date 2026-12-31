import { useState } from 'react';
import {
  accountApi,
  type AccountListItem,
} from '@/features/account/account.api';
import {
  LoadError,
  filterPanel,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { roleLabels, roleTones } from '@/shared/constants/enum.constant';
import { formatDate } from '@/shared/format-date';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { Badge } from '@/shared/ui/badge';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import DataTable from '@/shared/ui/data-table/data-table';
import type { ColumnDef } from '@/shared/ui/data-table/data-table.types';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import { notifyApi } from '../notify.api';
import { listReminders } from '../notify-domain';
import type { NotifyLink } from '../types/notify.types';
import { useNotifyAction } from '../use-notify-action';
import { LinkActions } from './link-actions';
import { NotifyError } from './notify-form-controls';
import { ReminderModal } from './reminder-modal';
import { SendTestModal } from './send-test-modal';

const filters = [
  { value: 'all', label: 'Tất cả' },
  { value: 'linked', label: 'Đã liên kết' },
  { value: 'unlinked', label: 'Chưa liên kết' },
] as const;

type Filter = (typeof filters)[number]['value'];

type Row = { account: AccountListItem; link?: NotifyLink };

const loadAccounts = () =>
  accountApi.listAll({ keyword: '', role: '', status: '' });

export function OfficerReminders({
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
  const accounts = useResource('zalo-officers', loadAccounts);
  const [filter, setFilter] = useState<Filter>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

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

  const linksByAccount = new Map(links.map((link) => [link.accountId, link]));
  const rows: Row[] = (accounts.data ?? []).map((account) => ({
    account,
    link: linksByAccount.get(account.id),
  }));
  rows.sort((a, b) => Number(Boolean(b.link)) - Number(Boolean(a.link)));
  const linked = rows.filter((row) => row.link);
  const reminded = linked.filter(
    (row) => listReminders(row.link!.reminders).length > 0,
  );
  const visible =
    filter === 'all'
      ? rows
      : rows.filter((row) => Boolean(row.link) === (filter === 'linked'));
  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(visible.length / pageSize)),
  );
  const busy = loading || accounts.loading;

  const columns: ColumnDef<Row>[] = [
    {
      id: 'account',
      header: 'Cán bộ',
      cell: ({ account }) => (
        <div className="min-w-28">
          <div className="font-medium">
            {`${account.lastName} ${account.firstName}`.trim() ||
              account.username}
          </div>
          <div className="text-muted-foreground text-xs">
            {account.username}
            {account.status === 'INACTIVE' && ' · Đã khóa'}
          </div>
        </div>
      ),
    },
    {
      id: 'role',
      header: 'Vai trò',
      cell: ({ account: { role } }) =>
        role ? <Badge tone={roleTones[role]}>{roleLabels[role]}</Badge> : '—',
    },
    {
      id: 'zalo',
      header: 'Zalo',
      cell: ({ link }) =>
        link ? (
          <div className="space-y-0.5">
            <Badge tone="emerald">
              {link.displayName
                ? `Đã liên kết · ${link.displayName}`
                : 'Đã liên kết'}
            </Badge>
            <div className="text-muted-foreground text-xs">
              Từ {formatDate(link.linkedAt, 'local')}
            </div>
          </div>
        ) : (
          <Badge>Chưa liên kết</Badge>
        ),
    },
    {
      id: 'reminders',
      header: 'Lịch nhắc',
      cell: ({ link }) => {
        if (!link) return '—';
        const reminders = listReminders(link.reminders);
        return reminders.length ? (
          <div className="flex flex-wrap gap-1">
            {reminders.map((reminder) => (
              <Badge key={reminder} tone="sky">
                {reminder}
              </Badge>
            ))}
          </div>
        ) : (
          <span className="text-muted-foreground">Chưa bật lịch nhắc</span>
        );
      },
    },
    {
      id: 'actions',
      header: 'Thao tác',
      hideable: false,
      cell: ({ link }) =>
        link ? (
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
        ) : (
          '—'
        ),
    },
  ];

  return (
    <div className={filterPanel}>
      <SectionTitleForm title="Cán bộ & lịch nhắc Zalo">
        {error || accounts.error ? (
          <LoadError
            retry={() => {
              if (error) retry();
              if (accounts.error) accounts.retry();
            }}
          >
            Không tải được danh sách cán bộ và liên kết Zalo.
          </LoadError>
        ) : (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-muted-foreground text-sm" aria-live="polite">
                {busy
                  ? 'Đang tải…'
                  : `${linked.length}/${rows.length} cán bộ đã liên kết · ${reminded.length} người có lịch nhắc`}
              </p>
              <div
                role="group"
                aria-label="Lọc theo liên kết Zalo"
                className="bg-muted flex w-fit max-w-full gap-1 rounded-lg p-1"
              >
                {filters.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={filter === item.value}
                    className={`rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition ${filter === item.value ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                    onClick={() => {
                      setFilter(item.value);
                      setPage(1);
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <DataTable
              tableId="notify-zalo-officers"
              columns={columns}
              data={visible.slice(
                (currentPage - 1) * pageSize,
                currentPage * pageSize,
              )}
              loading={busy}
              getRowId={(row) => row.account.id}
              emptyMessage="Không có cán bộ phù hợp."
              pagination={{
                page: currentPage,
                pageSize,
                totalItems: visible.length,
                onPageChange: setPage,
                onPageSizeChange: (size) => {
                  setPageSize(size);
                  setPage(1);
                },
              }}
            />
          </div>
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
