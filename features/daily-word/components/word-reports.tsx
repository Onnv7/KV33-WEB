'use client';

import Link from 'next/link';
import { Download, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  LoadError,
  filterPanel,
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { ReportWindowStatus } from '@/features/daily-report/components/report-window-status';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import { RouteConstant } from '@/shared/constants/route.constant';
import { useResource } from '@/shared/hooks/use-resource';
import { Badge } from '@/shared/ui/badge';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { RowAction } from '@/shared/ui/row-action';
import TextInput from '@/shared/ui/text-input';
import { dailyWordApi } from '../daily-word.api';
import { downloadWord } from '../daily-word-download';
import type { ReportFile } from '../types/daily-word.types';
import { useWordActions } from '../use-word-actions';

const timeFormat = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const sizeFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });

type Confirmation =
  { kind: 'replace'; date: string } | { kind: 'delete'; report: ReportFile };

export default function WordReports() {
  const reports = useResource('word-reports', dailyWordApi.getReports);
  const template = useResource(
    'word-report-template',
    dailyWordApi.getTemplate,
  );
  const [date, setDate] = useState(todayInVietnam);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const { busy, error, clearError, run, preview } = useWordActions();

  function requestConfirmation(next: Confirmation) {
    clearError();
    setConfirmation(next);
  }

  async function create(reportDate: string) {
    await dailyWordApi.createReport(reportDate);
    reports.retry();
  }

  function requestCreate() {
    if (reports.data?.some((report) => report.reportDate === date)) {
      requestConfirmation({ kind: 'replace', date });
      return;
    }
    void run(async () => {
      const current = await dailyWordApi.getReports();
      if (current.some((report) => report.reportDate === date)) {
        requestConfirmation({ kind: 'replace', date });
        return;
      }
      await create(date);
    });
  }

  function confirm() {
    if (!confirmation) return;
    void run(
      async () => {
        if (confirmation.kind === 'replace') {
          await create(confirmation.date);
        } else {
          await dailyWordApi.deleteReport(confirmation.report.id);
          reports.retry();
        }
        setConfirmation(null);
      },
      confirmation.kind === 'replace'
        ? 'Đã tạo lại báo cáo.'
        : 'Đã xóa báo cáo.',
    );
  }

  const columns: ColumnDef<ReportFile>[] = [
    {
      id: 'reportDate',
      header: 'Ngày báo cáo',
      cell: (row) => row.reportDate.split('-').reverse().join('/'),
    },
    { id: 'fileName', header: 'Tên file', accessorKey: 'fileName' },
    {
      id: 'createdAt',
      header: 'Tạo lúc',
      cell: (row) => timeFormat.format(new Date(row.createdAt)),
    },
    {
      id: 'automatic',
      header: 'Kiểu',
      cell: (row) => (
        <Badge tone={row.automatic ? 'sky' : 'neutral'}>
          {row.automatic ? 'Tự động' : 'Thủ công'}
        </Badge>
      ),
    },
    {
      id: 'size',
      header: 'Dung lượng',
      align: 'right',
      cell: (row) => `${sizeFormat.format(row.size / 1024)} KB`,
    },
    {
      id: 'actions',
      header: 'Thao tác',
      align: 'center',
      hideable: false,
      cell: (row) => (
        <div className="flex justify-center gap-1">
          <RowAction
            icon={Download}
            label="Tải về"
            tone="primary"
            disabled={busy}
            onClick={() => {
              void run(async () =>
                downloadWord(
                  await dailyWordApi.downloadReport(row.id),
                  row.fileName,
                ),
              );
            }}
          />
          <RowAction
            icon={Trash2}
            label="Xóa"
            tone="danger"
            disabled={busy}
            onClick={() => requestConfirmation({ kind: 'delete', report: row })}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className={filterPanel}>
        <div className="flex flex-wrap items-end gap-2">
          <div className="w-full sm:w-44">
            <TextInput
              id="word-report-date"
              variant="compact"
              type="date"
              label="Ngày báo cáo"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>
          <button
            type="button"
            className={primaryButton}
            disabled={busy || !date || !reports.data}
            onClick={requestCreate}
          >
            Tạo báo cáo
          </button>
          <button
            type="button"
            className={secondaryButton}
            disabled={busy || !date}
            onClick={() => void run(() => preview(date))}
          >
            Xem trước
          </button>
          <Link
            className={secondaryButton}
            href={RouteConstant.dashboard.settings.dailyWord}
          >
            Thiết lập mẫu
          </Link>
          <ReportWindowStatus />
        </div>
        {template.error ? (
          <LoadError retry={template.retry}>
            Không tải được giờ tự tạo.
          </LoadError>
        ) : (
          <p className="text-muted-foreground text-sm">
            {template.loading
              ? 'Đang tải giờ tự tạo…'
              : template.data?.autoTime
                ? `Tự tạo lúc ${template.data.autoTime.slice(0, 5)} mỗi ngày.`
                : 'Chưa bật tự tạo.'}{' '}
            File được xóa khi sang ngày mới.
          </p>
        )}
        {error && !confirmation && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
      </div>
      {reports.error && (
        <LoadError retry={reports.retry}>
          Không tải được danh sách báo cáo Word.
        </LoadError>
      )}
      <DataTable
        tableId="daily-word-reports"
        data={reports.data ?? []}
        columns={columns}
        getRowId={(row) => row.id}
        loading={reports.loading}
        emptyMessage="Chưa có báo cáo Word."
      />
      <ConfirmModal
        open={Boolean(confirmation)}
        title={
          confirmation?.kind === 'delete' ? 'Xóa báo cáo' : 'Tạo lại báo cáo'
        }
        confirmLabel={confirmation?.kind === 'delete' ? 'Xóa' : 'Tạo lại'}
        loadingLabel="Đang xử lý…"
        isLoading={busy}
        onClose={() => setConfirmation(null)}
        onConfirm={confirm}
      >
        {confirmation?.kind === 'delete'
          ? `Xóa file ${confirmation.report.fileName}?`
          : 'Đã có file cho ngày này. Tạo lại?'}
        {error && confirmation && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
      </ConfirmModal>
    </div>
  );
}
