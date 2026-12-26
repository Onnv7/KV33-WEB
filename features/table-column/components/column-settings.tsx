'use client';

import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  ListChecks,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import CatalogSettings from '@/features/catalog/components/catalog-settings';
import type { Catalog } from '@/features/catalog/types/catalog.types';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { Badge } from '@/shared/ui/badge';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { RowAction } from '@/shared/ui/row-action';
import { tableColumnApi } from '../table-column.api';
import type {
  ColumnChange,
  ColumnDraft,
  ManagedTable,
  ManagedTableColumn,
} from '../types/table-column.types';
import { columnTypeInfo } from '../column-types';
import { ColumnFormModal } from './column-form-modal';

const tableLabels: Record<ManagedTable, string> = {
  facility: 'Cơ sở',
  report: 'Công tác kiểm tra',
  penalty: 'Xử phạt vi phạm',
};

const tables = Object.keys(tableLabels) as ManagedTable[];

const columnCatalogs: Partial<Record<ManagedTable, Record<string, Catalog>>> = {
  report: { type: 'inspection-types', agency: 'coordinating-agencies' },
};

const primaryButton =
  'whitespace-nowrap rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white disabled:opacity-50';
const secondaryButton =
  'whitespace-nowrap rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50';

type ColumnAction =
  | { kind: 'edit'; column: ManagedTableColumn | null }
  | { kind: 'delete'; column: ManagedTableColumn };

export default function ColumnSettings() {
  const [table, setTable] = useState<ManagedTable>('facility');
  const [busy, setBusy] = useState(false);

  return (
    <div className="space-y-3">
      <p className="text-muted-foreground text-sm">
        Cột có sẵn đổi tên, ẩn và sắp xếp được. Cột tự thêm xóa được khi chưa có
        dữ liệu.
      </p>
      <ColumnList key={table} table={table} busy={busy} setBusy={setBusy}>
        <div
          role="group"
          aria-label="Bảng dữ liệu"
          className="flex flex-wrap gap-2"
        >
          {tables.map((option) => (
            <button
              key={option}
              type="button"
              className={table === option ? primaryButton : secondaryButton}
              aria-pressed={table === option}
              disabled={busy}
              onClick={() => setTable(option)}
            >
              {tableLabels[option]}
            </button>
          ))}
        </div>
      </ColumnList>
    </div>
  );
}

function ColumnList({
  table,
  busy,
  setBusy,
  children,
}: {
  children: ReactNode;
  table: ManagedTable;
  busy: boolean;
  setBusy: (busy: boolean) => void;
}) {
  const [rows, setRows] = useState<ManagedTableColumn[] | null>(null);
  const resource = useResource(
    'managed-columns:' + table,
    () => tableColumnApi.listManaged(table),
    { onSuccess: setRows },
  );
  const [action, setAction] = useState<ColumnAction | null>(null);
  const [openCatalog, setOpenCatalog] = useState<string | null>(null);
  const submitting = useRef(false);
  const toast = useToast();

  async function run(change: () => Promise<void>, title: string) {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    try {
      await change();
      setAction(null);
      resource.retry();
      toast.success({ title, message: 'Đã cập nhật cột dữ liệu.' });
    } catch {
      return;
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  function close() {
    if (!submitting.current) setAction(null);
  }

  function moveColumn(index: number, delta: number) {
    if (!rows) return;
    const target = index + delta;
    if (target < 0 || target >= rows.length) return;
    const ids = rows.map((row) => row.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(target, 0, moved);
    void run(() => tableColumnApi.reorder(table, ids), 'Đã sắp xếp cột');
  }

  async function handleSave(payload: ColumnDraft | ColumnChange) {
    if (action?.kind !== 'edit') return;
    const existing = action.column;
    await run(
      () =>
        existing
          ? tableColumnApi.update(table, existing.id, payload)
          : tableColumnApi.create(table, payload as ColumnDraft),
      existing ? 'Đã cập nhật cột' : 'Đã thêm cột',
    );
  }

  const loadingInitial = rows === null && resource.loading;
  const list = rows ?? [];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {children}
        <button
          type="button"
          className={primaryButton}
          disabled={busy || loadingInitial || resource.error}
          onClick={() => setAction({ kind: 'edit', column: null })}
        >
          Thêm cột
        </button>
      </div>

      {resource.error ? (
        <div role="alert" className="space-y-2 text-sm">
          <p>Không tải được danh sách cột.</p>
          <button
            type="button"
            onClick={resource.retry}
            className={secondaryButton}
          >
            Thử lại
          </button>
        </div>
      ) : loadingInitial ? (
        <p role="status" className="text-muted-foreground text-sm">
          Đang tải danh sách cột…
        </p>
      ) : list.length === 0 ? (
        <p className="text-muted-foreground text-sm">Chưa có cột nào.</p>
      ) : (
        <ul className="border-border divide-border bg-card divide-y rounded-xl border">
          {list.map((column, index) => {
            const hasUsage = column.usageCount > 0;
            const catalog = column.builtin
              ? columnCatalogs[table]?.[column.id]
              : undefined;
            const catalogOpen = openCatalog === column.id;
            return (
              <li
                key={column.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-foreground text-sm font-medium wrap-anywhere">
                      {column.label}
                    </span>
                    <Badge tone={column.builtin ? 'neutral' : 'emerald'}>
                      {column.builtin ? 'Có sẵn' : 'Tự thêm'}
                    </Badge>
                    {!column.builtin && column.type && (
                      <Badge tone="neutral">
                        {columnTypeInfo[column.type].label}
                      </Badge>
                    )}
                    {column.required && <Badge tone="amber">Bắt buộc</Badge>}
                    {column.rules?.unique && (
                      <Badge tone="amber">Duy nhất</Badge>
                    )}
                    {column.hidden && <Badge tone="neutral">Đang ẩn</Badge>}
                  </div>
                  {!column.builtin && (
                    <p className="text-muted-foreground text-xs">
                      {hasUsage
                        ? `Đang có dữ liệu ở ${column.usageCount} dòng`
                        : 'Chưa có dữ liệu'}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {catalog && (
                    <button
                      type="button"
                      className={`${secondaryButton} mr-2 inline-flex items-center gap-1.5`}
                      aria-expanded={catalogOpen}
                      aria-label={`Các mục của ${column.label}`}
                      onClick={() =>
                        setOpenCatalog(catalogOpen ? null : column.id)
                      }
                    >
                      <ListChecks size={16} aria-hidden="true" />
                      Các mục
                    </button>
                  )}
                  <RowAction
                    icon={ArrowUp}
                    label={`Đưa ${column.label} lên`}
                    hint="Lên"
                    tone="neutral"
                    disabled={busy || index === 0}
                    onClick={() => moveColumn(index, -1)}
                  />
                  <RowAction
                    icon={ArrowDown}
                    label={`Đưa ${column.label} xuống`}
                    hint="Xuống"
                    tone="neutral"
                    disabled={busy || index === list.length - 1}
                    onClick={() => moveColumn(index, 1)}
                  />
                  <RowAction
                    icon={Pencil}
                    label={`Sửa ${column.label}`}
                    hint="Sửa"
                    disabled={busy}
                    onClick={() => setAction({ kind: 'edit', column })}
                  />
                  <RowAction
                    icon={column.hidden ? Eye : EyeOff}
                    label={`${column.hidden ? 'Hiện' : 'Ẩn'} ${column.label}`}
                    hint={column.hidden ? 'Hiện' : 'Ẩn'}
                    tone="warning"
                    disabled={busy || column.locked}
                    onClick={() =>
                      void run(
                        () =>
                          tableColumnApi.update(table, column.id, {
                            hidden: !column.hidden,
                          }),
                        column.hidden ? 'Đã hiện cột' : 'Đã ẩn cột',
                      )
                    }
                  />
                  {!column.builtin && (
                    <RowAction
                      icon={Trash2}
                      label={`Xóa ${column.label}`}
                      hint={hasUsage ? 'Đang có dữ liệu, chỉ ẩn được' : 'Xóa'}
                      tone="danger"
                      disabled={busy || hasUsage}
                      onClick={() => setAction({ kind: 'delete', column })}
                    />
                  )}
                </div>
                {catalog && catalogOpen && (
                  <div className="border-border w-full border-t pt-3">
                    <CatalogSettings catalog={catalog} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <ColumnFormModal
        open={action?.kind === 'edit'}
        column={action?.kind === 'edit' ? action.column : null}
        busy={busy}
        onClose={close}
        onSubmit={handleSave}
      />

      {action?.kind === 'delete' && (
        <ConfirmModal
          open
          title="Xóa cột dữ liệu"
          confirmLabel="Xóa"
          loadingLabel="Đang xóa…"
          isLoading={busy}
          onClose={close}
          onConfirm={() =>
            void run(
              () => tableColumnApi.remove(table, action.column.id),
              'Đã xóa cột',
            )
          }
        >
          Xóa cột <strong>{action.column.label}</strong>?
        </ConfirmModal>
      )}
    </div>
  );
}
