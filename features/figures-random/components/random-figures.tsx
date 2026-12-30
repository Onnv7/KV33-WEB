'use client';

import { useRef, useState } from 'react';
import {
  filterPanel,
  LoadError,
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { AppError } from '@/shared/errors/app-error';
import { formatDate } from '@/shared/format-date';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { choiceClass, inputClass } from '@/shared/ui/form-classes';
import TextInput from '@/shared/ui/text-input';
import {
  randomDraft,
  randomSettingsBody,
  type ColumnDraft,
  type RandomDraft,
} from '../figures-random-draft';
import { figuresRandomApi } from '../figures-random.api';
import type { RandomColumn, RandomSettings } from '../figures-random.types';

const weekdayOptions = [
  { value: 1, label: 'T2' },
  { value: 2, label: 'T3' },
  { value: 3, label: 'T4' },
  { value: 4, label: 'T5' },
  { value: 5, label: 'T6' },
  { value: 6, label: 'T7' },
  { value: 0, label: 'CN' },
];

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

  const toggleWeekday = (day: number, checked: boolean) =>
    setDraft(
      (current) =>
        current && {
          ...current,
          weekdays: checked
            ? [...current.weekdays, day].sort()
            : current.weekdays.filter((value) => value !== day),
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
          <div className="w-full sm:w-44">
            <TextInput
              id="figures-random-time"
              variant="compact"
              type="time"
              label="Giờ chạy"
              disabled={!ready || busy}
              value={draft?.autoTime ?? ''}
              onChange={(event) => {
                const autoTime = event.target.value;
                setDraft((current) => current && { ...current, autoTime });
              }}
            />
          </div>
          <fieldset disabled={!ready || busy}>
            <legend className="mb-1.5 text-sm font-medium">
              Thứ được chạy
            </legend>
            <div className="flex min-h-10 flex-wrap items-center gap-3">
              {weekdayOptions.map(({ value, label }) => (
                <label
                  key={value}
                  className="flex items-center gap-1.5 text-sm"
                >
                  <input
                    type="checkbox"
                    className={choiceClass}
                    checked={draft?.weekdays.includes(value) ?? false}
                    onChange={(event) =>
                      toggleWeekday(value, event.target.checked)
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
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
          Để trống giờ chạy để tắt tự động. Chỉ điền ô còn trống.
          {settings &&
            ` Lần chạy gần nhất: ${settings.lastRun ? formatDate(settings.lastRun) : 'chưa chạy'}.`}
          {dirty && ' Lưu cấu hình trước khi chạy ngay.'}
        </p>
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
