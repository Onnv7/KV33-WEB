import { useState } from 'react';
import {
  LoadError,
  filterPanel,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { useResource } from '@/shared/hooks/use-resource';
import { Badge } from '@/shared/ui/badge';
import DataTable from '@/shared/ui/data-table/data-table';
import type { ColumnDef } from '@/shared/ui/data-table/data-table.types';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import { notifyApi } from '../notify.api';
import { formatNotifyDate, reminderLabels } from '../notify.constants';
import type { NotifyLog, ReminderKind } from '../types/notify.types';

const columns: ColumnDef<NotifyLog>[] = [
  { id: 'at', header: 'Thời gian', cell: ({ at }) => formatNotifyDate(at) },
  {
    id: 'accountName',
    header: 'Tài khoản',
    cell: ({ accountName }) => accountName ?? '—',
  },
  {
    id: 'kind',
    header: 'Loại tin nhắn',
    cell: ({ kind }) => {
      if (kind === 'test') return 'Gửi thử';
      if (kind === 'unlink' || kind === 'huylienket') return 'Gỡ liên kết';
      if (kind === 'lienket') return 'Liên kết Zalo';
      if (kind === 'figures_reminder') return 'Nhắc số liệu ngày';
      if (kind === 'figures_summary') return 'Tổng hợp số liệu ngày';
      return reminderLabels[kind as ReminderKind] ?? `Lệnh /${kind}`;
    },
  },
  {
    id: 'result',
    header: 'Kết quả',
    cell: ({ ok }) => (
      <Badge tone={ok ? 'emerald' : 'red'}>
        {ok ? 'Thành công' : 'Thất bại'}
      </Badge>
    ),
  },
  { id: 'error', header: 'Lỗi', cell: ({ error }) => error ?? '—' },
  {
    id: 'preview',
    header: 'Nội dung',
    cell: ({ preview }) => (
      <span className="whitespace-pre-wrap">{preview || '—'}</span>
    ),
  },
];

export function NotifyLogs({ revision }: { revision: number }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const logs = useResource(`zalo-logs:${page}:${pageSize}:${revision}`, () =>
    notifyApi.getLogs(page, pageSize),
  );

  return (
    <div className={filterPanel}>
      <SectionTitleForm title="Nhật ký">
        <div className="flex justify-end">
          <button
            type="button"
            className={secondaryButton}
            disabled={logs.loading}
            onClick={logs.retry}
          >
            Làm mới
          </button>
        </div>
        {logs.error ? (
          <LoadError retry={logs.retry}>
            Không tải được nhật ký bot Zalo.
          </LoadError>
        ) : (
          <DataTable
            tableId="notify-zalo-logs"
            columns={columns}
            data={logs.data?.items ?? []}
            loading={logs.loading}
            getRowId={(log) => log.id}
            emptyMessage="Chưa có nhật ký gửi tin nhắn."
            pagination={{
              page,
              pageSize,
              totalItems: logs.data?.totalItems ?? 0,
              onPageChange: setPage,
              onPageSizeChange: (size) => {
                setPageSize(size);
                setPage(1);
              },
            }}
          />
        )}
      </SectionTitleForm>
    </div>
  );
}
