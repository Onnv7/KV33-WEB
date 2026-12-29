'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import { arrangeColumns } from '@/features/table-column/arrange-columns';
import { useColumnGroups } from '@/features/table-column/hooks/use-column-groups';
import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { formatDate } from '@/shared/format-date';
import { useLeaveGuard } from '@/shared/hooks/use-leave-guard';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { Badge } from '@/shared/ui/badge';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { inputClass } from '@/shared/ui/form-classes';
import { LeaveGuardModal } from '@/shared/ui/leave-guard-modal';
import LoadingOverlay from '@/shared/ui/loading-overlay';
import { useDailyReport } from '../context/daily-report-context';
import { dateOnly } from '../date-ranges';
import { figuresApi } from '../figures.api';
import {
  figuresSaveBody,
  gridRows,
  noEdits,
  type FigureEdit,
  type FigureEdits,
} from '../figures-grid';
import { useReportAction } from '../hooks/use-report-action';
import type { FiguresDay, FiguresSaveBody } from '../types/figures.types';
import { FiguresTable, type FigureColumn } from './figures-table';
import { LoadError, primaryButton, secondaryButton } from './report-controls';

function shiftDay(day: string, offset: number) {
  const date = dateOnly(day);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function FiguresEntry() {
  const { accountId, isAdmin, resourceKey } = useDailyReport();
  const toast = useToast();
  const today = todayInVietnam();
  const [day, setDay] = useState(today);
  const [loaded, setLoaded] = useState<FiguresDay>();
  const [editsByDay, setEditsByDay] = useState<Record<string, FigureEdits>>({});
  const [pending, setPending] = useState<FiguresSaveBody | null>(null);
  const [leaveError, setLeaveError] = useState('');
  const [leaveAfterSave, setLeaveAfterSave] = useState(false);
  const resource = useResource(
    `figures:${resourceKey}:${day}`,
    () => figuresApi.day(day),
    { onSuccess: setLoaded },
  );
  const layout = useTableLayout('figures');
  const groups = useColumnGroups('figures');
  const { busy, run } = useReportAction(() => {
    setPending(null);
    setLeaveAfterSave(false);
    setEditsByDay((current) => ({ ...current, [day]: noEdits }));
  }, 'Đã lưu số liệu ngày.');

  const data = loaded?.day === day ? loaded : undefined;
  const custom = new Map(
    (layout.data ?? [])
      .filter((column) => !column.builtin)
      .map((column) => [column.id, column]),
  );
  const columns = arrangeColumns([], layout.data, [], groups.data).flatMap(
    ({ id, group, tone }): FigureColumn[] => {
      const column = custom.get(id);
      return column ? [{ ...column, group, tone }] : [];
    },
  );
  const officerLabel =
    layout.data?.find(({ id }) => id === 'officer')?.label ?? 'Cán bộ';
  const edits = editsByDay[day] ?? noEdits;
  const ready = data && layout.data && !groups.loading;
  const rows = ready ? gridRows(data, columns, edits, isAdmin, accountId) : [];
  const dirty = rows.some(
    (row) => row.changed && (row.saved || (!row.removed && !row.empty)),
  );
  const leaveGuard = useLeaveGuard(dirty);
  const failed = resource.error || layout.error;

  const update = (change: (current: FigureEdits) => FigureEdits) =>
    setEditsByDay((current) => ({
      ...current,
      [day]: change(current[day] ?? noEdits),
    }));
  const editRow = (key: string, edit: FigureEdit) =>
    update((current) => ({
      ...current,
      rows: { ...current.rows, [key]: { ...current.rows[key], ...edit } },
    }));

  const save = (body: FiguresSaveBody, leaveAfter = false) =>
    void run(async () => {
      setLoaded(await figuresApi.save(day, body));
      if (leaveAfter) {
        setLeaveError('');
        leaveGuard.leave();
      }
    }, 'Đã lưu');

  function submit(leaveAfter = false) {
    const { body, error } = figuresSaveBody(
      rows,
      columns,
      (id) => data?.officers.find((item) => item.id === id)?.name ?? '',
    );
    if (error) {
      if (leaveAfter) setLeaveError(error);
      else toast.error({ title: 'Chưa thể lưu', message: error });
      return;
    }
    if (leaveAfter) setLeaveError('');
    if (body.removed.length) {
      setLeaveAfterSave(leaveAfter);
      setPending(body);
    } else if (body.rows.length) save(body, leaveAfter);
    else if (leaveAfter) leaveGuard.leave();
  }

  function addRow() {
    update((current) => ({
      ...current,
      added: [...current.added, `added:${crypto.randomUUID()}`],
    }));
  }

  return (
    <div className="bg-card border-border flex h-full min-h-0 flex-col overflow-hidden rounded-xl border">
      <div className="border-border flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
        <h3 className="font-semibold">Ngày {formatDate(day)}</h3>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
          <button
            type="button"
            aria-label="Ngày trước"
            className={secondaryButton}
            disabled={busy}
            onClick={() => setDay(shiftDay(day, -1))}
          >
            <ChevronLeft size={16} aria-hidden />
          </button>
          <input
            type="date"
            aria-label="Ngày nhập số liệu"
            className={`${inputClass()} min-w-0 flex-1 sm:w-40! sm:flex-none`}
            max={today}
            value={day}
            disabled={busy}
            onChange={(event) => {
              const next = event.target.value;
              if (next && next <= today) setDay(next);
            }}
          />
          <button
            type="button"
            aria-label="Ngày sau"
            className={secondaryButton}
            disabled={busy || day >= today}
            onClick={() => setDay(shiftDay(day, 1))}
          >
            <ChevronRight size={16} aria-hidden />
          </button>
          <button
            type="button"
            className={`${secondaryButton} w-full sm:w-auto`}
            disabled={busy}
            onClick={() => setDay(today)}
          >
            Hôm nay
          </button>
        </div>
      </div>
      {data && (
        <div className="bg-muted border-border flex flex-wrap items-center gap-3 border-b px-4 py-2 text-sm">
          <span>
            Đã lưu: <strong>{data.rows.length}</strong> dòng
          </span>
          <Badge tone={data.canWrite ? 'emerald' : 'amber'}>
            {!data.canWrite
              ? 'Ngày này đã khóa'
              : isAdmin
                ? 'Admin: được sửa và nhập cho ngày này'
                : 'Bạn chỉ sửa dòng của mình'}
          </Badge>
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-auto">
        {failed ? (
          <div className="p-4">
            <LoadError
              retry={() => {
                resource.retry();
                layout.retry();
                groups.retry();
              }}
            >
              Không tải được số liệu ngày.
            </LoadError>
          </div>
        ) : !ready ? (
          <p role="status" className="text-muted-foreground p-4 text-sm">
            Đang tải số liệu…
          </p>
        ) : (
          <fieldset disabled={busy}>
            <FiguresTable
              officerLabel={officerLabel}
              columns={columns}
              rows={rows}
              officers={data.officers}
              isAdmin={isAdmin}
              onOfficer={(key, officerId) => editRow(key, { officerId })}
              onDraft={(key, draft) => editRow(key, { draft })}
              onRemove={(key) =>
                edits.added.includes(key)
                  ? update((current) => ({
                      ...current,
                      added: current.added.filter((item) => item !== key),
                    }))
                  : editRow(key, { removed: true })
              }
            />
          </fieldset>
        )}
      </div>
      {ready && !failed && data.canWrite && (
        <div className="border-border flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3">
          <div>
            {isAdmin && (
              <button
                type="button"
                className={secondaryButton}
                disabled={busy}
                onClick={addRow}
              >
                <Plus size={16} aria-hidden />
                Thêm dòng
              </button>
            )}
          </div>
          <button
            type="button"
            className={`${primaryButton} px-6`}
            disabled={busy || !dirty}
            onClick={() => submit()}
          >
            Lưu
          </button>
        </div>
      )}
      <LeaveGuardModal
        open={Boolean(leaveGuard.target) && pending === null}
        busy={busy}
        error={leaveGuard.target ? leaveError : undefined}
        canSave={Boolean(ready && !failed && data.canWrite)}
        onStay={() => {
          setLeaveError('');
          leaveGuard.stay();
        }}
        onDiscard={() => {
          setLeaveError('');
          leaveGuard.leave();
        }}
        onSave={() => submit(true)}
      />
      <ConfirmModal
        open={pending !== null}
        title="Xóa số liệu đã lưu"
        confirmLabel="Lưu và xóa"
        loadingLabel="Đang lưu…"
        isLoading={busy}
        onClose={() => {
          setPending(null);
          setLeaveAfterSave(false);
          if (leaveAfterSave) leaveGuard.stay();
        }}
        onConfirm={() => {
          if (pending) save(pending, leaveAfterSave);
        }}
      >
        Có {pending?.removed.length} dòng đã lưu sẽ bị xóa. Bạn có chắc muốn
        lưu?
      </ConfirmModal>
      <LoadingOverlay isLoading={busy && pending === null} text="Đang lưu…" />
    </div>
  );
}
