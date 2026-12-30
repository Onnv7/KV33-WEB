'use client';

import { useRef, useState } from 'react';
import {
  filterPanel,
  LoadError,
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { AppError } from '@/shared/errors/app-error';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { choiceClass, inputClass } from '@/shared/ui/form-classes';
import { ScheduleHint } from '@/shared/ui/schedule-hint';
import {
  randomDraft,
  randomSettingsBody,
  type ColumnDraft,
  type RandomDraft,
} from '../figures-random-draft';
import { figuresRandomApi } from '../figures-random.api';
import type { RandomColumn, RandomSettings } from '../figures-random.types';

function ruleHint({ ruleMin, ruleMax }: RandomColumn) {
  if (ruleMin !== null && ruleMax !== null)
    return `Giới hạn ${ruleMin} – ${ruleMax}`;
  if (ruleMin !== null) return `Tối thiểu ${ruleMin}`;
  if (ruleMax !== null) return `Tối đa ${ruleMax}`;
  return '';
}

export default function RandomFigures() {
  const toast = useToast();
  const [settings, setSettings] = useState<RandomSettings>();
  const [draft, setDraft] = useState<RandomDraft>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);

  function accept(next: RandomSettings) {
    setSettings(next);
    setDraft(randomDraft(next));
  }

  const resource = useResource('figures-random', figuresRandomApi.get, {
    onSuccess: accept,
  });
  const ready = settings && draft;
  const dirty =
    ready && JSON.stringify(draft) !== JSON.stringify(randomDraft(settings));

  async function run(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (error) {
      setError(
        (error instanceof AppError && error.subErrorMessage) ||
          'Không thể thực hiện thao tác. Vui lòng thử lại.',
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  const save = () =>
    void run(async () => {
      if (!draft) return;
      accept(await figuresRandomApi.save(randomSettingsBody(draft)));
      toast.success({ message: 'Đã lưu cấu hình.' });
    });

  const runNow = () =>
    void run(async () => {
      const { filled } = await figuresRandomApi.run();
      toast.success({ message: `Đã điền ${filled} ô` });
    });

  const updateColumn = (columnId: string, change: Partial<ColumnDraft>) =>
    setDraft(
      (current) =>
        current && {
          ...current,
          columns: {
            ...current.columns,
            [columnId]: { ...current.columns[columnId], ...change },
          },
        },
    );

  const boundInput = (
    row: RandomColumn,
    field: 'min' | 'max',
    label: string,
  ) => (
    <input
      type="number"
      step={1}
      aria-label={`${label} của ${row.label}`}
      className={`${inputClass()} min-w-24 text-center tabular-nums`}
      disabled={busy}
      value={draft?.columns[row.columnId]?.[field] ?? ''}
      onChange={(event) =>
        updateColumn(row.columnId, { [field]: event.target.value })
      }
    />
  );

  const columns: ColumnDef<RandomColumn>[] = [
    {
      id: 'label',
      header: 'Cột',
      hideable: false,
      cell: (row) => (
        <div>
          {row.label}
          <div className="text-muted-foreground text-xs">{ruleHint(row)}</div>
        </div>
      ),
    },
    { id: 'group', header: 'Nhóm', cell: (row) => row.group ?? '—' },
    {
      id: 'enabled',
      header: 'Bật',
      align: 'center',
      hideable: false,
      cell: (row) => (
        <input
          type="checkbox"
          aria-label={`Bật ${row.label}`}
          className={choiceClass}
          disabled={busy}
          checked={draft?.columns[row.columnId]?.enabled ?? false}
          onChange={(event) =>
            updateColumn(row.columnId, { enabled: event.target.checked })
          }
        />
      ),
    },
    {
      id: 'min',
      header: 'Min',
      hideable: false,
      cell: (row) => boundInput(row, 'min', 'Min'),
    },
    {
      id: 'max',
      header: 'Max',
      hideable: false,
      cell: (row) => boundInput(row, 'max', 'Max'),
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-auto">
      <div className={filterPanel}>
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex gap-2">
            <button
              type="button"
              className={primaryButton}
              disabled={busy || !dirty}
              onClick={save}
            >
              Lưu
            </button>
            <button
              type="button"
              className={secondaryButton}
              disabled={busy || !ready || dirty}
              onClick={runNow}
            >
              Chạy ngay
            </button>
          </div>
        </div>
        <p className="text-muted-foreground text-sm">
          Chỉ điền ô còn trống.
          {dirty && ' Lưu cấu hình trước khi chạy ngay.'}
        </p>
        <ScheduleHint />
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
      </div>
      {resource.error ? (
        <LoadError retry={resource.retry}>Không tải được cấu hình.</LoadError>
      ) : (
        <DataTable
          tableId="figures-random-columns"
          data={settings?.columns ?? []}
          columns={columns}
          getRowId={(row) => row.columnId}
          loading={resource.loading}
          emptyMessage="Chưa có cột số trong bảng Số liệu ngày."
        />
      )}
    </div>
  );
}
