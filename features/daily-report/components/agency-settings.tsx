'use client';

import { useState, type FormEvent } from 'react';
import { useResource } from '@/shared/hooks/use-resource';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { Modal } from '@/shared/ui/modal';
import TextInput from '@/shared/ui/text-input';
import { useReportAction } from '../hooks/use-report-action';
import { reportService } from '../report.service';
import type { ReportAgency } from '../types/report.types';
import { LoadError, primaryButton, secondaryButton } from './report-controls';

type AgencyAction =
  | { kind: 'edit'; agency?: ReportAgency }
  | { kind: 'delete'; agency: ReportAgency };

export default function AgencySettings() {
  const agencies = useResource('agency-settings', reportService.agencies);
  const [action, setAction] = useState<AgencyAction | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const { busy, run } = useReportAction(() => {
    setAction(null);
    agencies.retry();
  }, 'Đã cập nhật danh sách cơ quan phối hợp.');

  function edit(agency?: ReportAgency) {
    setError('');
    setName(agency?.name ?? '');
    setAction({ kind: 'edit', agency });
  }

  function close() {
    if (!busy) setAction(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || action?.kind !== 'edit') return;
    const trimmedName = name.trim();
    if (!trimmedName || Array.from(trimmedName).length > 150) {
      setError('Tên cơ quan phải có từ 1 đến 150 ký tự.');
      return;
    }
    const id = action.agency?.id;
    void run(
      () => reportService.saveAgency(trimmedName, id),
      id ? 'Đã đổi tên cơ quan' : 'Đã thêm cơ quan',
    );
  }

  const columns: ColumnDef<ReportAgency>[] = [
    {
      id: 'name',
      header: 'Tên cơ quan',
      cell: ({ name }) => (
        <span className="block max-w-[min(45rem,60vw)] wrap-anywhere whitespace-normal">
          {name}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Thao tác',
      width: '11rem',
      hideable: false,
      cell: (agency) => (
        <div className="flex gap-2">
          <button
            type="button"
            className={secondaryButton}
            disabled={busy}
            onClick={() => edit(agency)}
          >
            Đổi tên
          </button>
          <button
            type="button"
            className={secondaryButton + ' text-destructive'}
            disabled={busy}
            onClick={() => setAction({ kind: 'delete', agency })}
          >
            Xóa
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Cơ quan phối hợp</h2>
        <button
          type="button"
          className={primaryButton}
          disabled={busy}
          onClick={() => edit()}
        >
          Thêm cơ quan
        </button>
      </div>
      {agencies.error ? (
        <LoadError retry={agencies.retry}>
          Không tải được cơ quan phối hợp.
        </LoadError>
      ) : (
        <div className="h-[min(55vh,32rem)] min-h-72">
          <DataTable
            tableId="coordinating-agencies"
            columns={columns}
            data={agencies.data ?? []}
            loading={agencies.loading}
            getRowId={({ id }) => id}
            emptyMessage="Chưa có cơ quan phối hợp."
          />
        </div>
      )}
      {action?.kind === 'edit' && (
        <Modal
          open
          fitContent
          title={
            action.agency ? 'Đổi tên cơ quan phối hợp' : 'Thêm cơ quan phối hợp'
          }
          maxWidth="max-w-md"
          onClose={close}
        >
          <form noValidate onSubmit={submit} className="space-y-4">
            <TextInput
              id="agency-name"
              variant="compact"
              label="Tên cơ quan"
              required
              autoFocus
              disabled={busy}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError('');
              }}
            />
            {error && (
              <p role="alert" className="text-destructive text-sm">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className={secondaryButton}
                disabled={busy}
                onClick={close}
              >
                Hủy
              </button>
              <button type="submit" className={primaryButton} disabled={busy}>
                {busy ? 'Đang lưu…' : 'Lưu'}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {action?.kind === 'delete' && (
        <ConfirmModal
          open
          title="Xóa cơ quan phối hợp"
          confirmLabel="Xóa"
          loadingLabel="Đang xóa…"
          isLoading={busy}
          onClose={close}
          onConfirm={() =>
            void run(
              () => reportService.removeAgency(action.agency.id),
              'Đã xóa cơ quan',
            )
          }
        >
          Xóa <strong>{action.agency.name}</strong>? Báo cáo cũ vẫn giữ tên cơ
          quan này. Cơ quan sẽ không còn trong danh sách lựa chọn.
        </ConfirmModal>
      )}
    </div>
  );
}
