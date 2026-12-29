import { useState } from 'react';
import {
  LoadError,
  filterPanel,
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { roleLabels } from '@/shared/constants/enum.constant';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { Badge } from '@/shared/ui/badge';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import DataTable from '@/shared/ui/data-table/data-table';
import type { ColumnDef } from '@/shared/ui/data-table/data-table.types';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import { notifyApi } from '../notify.api';
import type { NotifyCommand, NotifyLink } from '../types/notify.types';
import { useNotifyAction } from '../use-notify-action';
import { CommandModal } from './command-modal';
import { NotifyError } from './notify-form-controls';

export function BotCommands({ links }: { links: NotifyLink[] }) {
  const commands = useResource('zalo-commands', notifyApi.getCommands);
  const [editor, setEditor] = useState<{ command?: NotifyCommand }>();
  const [remove, setRemove] = useState<NotifyCommand>();
  const action = useNotifyAction();
  const toast = useToast();

  async function removeCommand() {
    if (!remove) return;
    if (
      await action.run(
        () => notifyApi.removeCommand(remove.id),
        'Không xóa được lệnh bot. Vui lòng thử lại.',
      )
    ) {
      setRemove(undefined);
      commands.retry();
      toast.success({ message: 'Đã xóa lệnh bot.' });
    }
  }

  const columns: ColumnDef<NotifyCommand>[] = [
    {
      id: 'name',
      header: 'Lệnh',
      cell: (command) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <code className="font-semibold">/{command.name}</code>
          {command.system && <Badge>Hệ thống</Badge>}
        </div>
      ),
    },
    {
      id: 'description',
      header: 'Mô tả',
      cell: ({ description }) => description,
    },
    {
      id: 'roles',
      header: 'Vai trò',
      cell: ({ roles }) =>
        roles.length
          ? roles.map((role) => roleLabels[role] ?? role).join(', ')
          : 'Tất cả',
    },
    {
      id: 'enabled',
      header: 'Trạng thái',
      cell: ({ enabled }) => (
        <Badge tone={enabled ? 'emerald' : 'neutral'}>
          {enabled ? 'Đang bật' : 'Đã tắt'}
        </Badge>
      ),
    },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: (command) =>
        command.system ? (
          '—'
        ) : (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              className={secondaryButton}
              aria-label={`Sửa lệnh ${command.name}`}
              onClick={() => setEditor({ command })}
            >
              Sửa
            </button>
            <button
              type="button"
              className={secondaryButton + ' text-destructive'}
              aria-label={`Xóa lệnh ${command.name}`}
              onClick={() => {
                action.setError('');
                setRemove(command);
              }}
            >
              Xóa
            </button>
          </div>
        ),
    },
  ];

  return (
    <div className={filterPanel}>
      <SectionTitleForm title="Lệnh bot">
        <div className="flex justify-end">
          <button
            type="button"
            className={primaryButton}
            onClick={() => setEditor({})}
          >
            Thêm lệnh
          </button>
        </div>
        {commands.error ? (
          <LoadError retry={commands.retry}>
            Không tải được danh sách lệnh bot.
          </LoadError>
        ) : (
          <DataTable
            tableId="notify-zalo-commands"
            columns={columns}
            data={commands.data ?? []}
            loading={commands.loading}
            getRowId={(command) => command.id}
            emptyMessage="Chưa có lệnh bot."
          />
        )}
      </SectionTitleForm>
      {editor && (
        <CommandModal
          command={editor.command}
          links={links}
          onClose={() => setEditor(undefined)}
          onSaved={() => {
            setEditor(undefined);
            commands.retry();
          }}
        />
      )}
      <ConfirmModal
        open={Boolean(remove)}
        title="Xóa lệnh bot?"
        confirmLabel="Xóa lệnh"
        loadingLabel="Đang xóa…"
        isLoading={action.busy}
        onClose={() => setRemove(undefined)}
        onConfirm={() => void removeCommand()}
      >
        <p>
          Bạn có muốn xóa lệnh <strong>/{remove?.name}</strong>?
        </p>
        <NotifyError message={action.error} />
      </ConfirmModal>
    </div>
  );
}
