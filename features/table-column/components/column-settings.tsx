'use client';

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Eye, EyeOff, ListChecks, Pencil, Trash2 } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import CatalogSettings, {
  type SettingsCatalog,
} from '@/features/catalog/components/catalog-settings';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { RowAction } from '@/shared/ui/row-action';
import { tableColumnApi } from '../table-column.api';
import type {
  ColumnChange,
  ColumnColor,
  ColumnDraft,
  ColumnGroup,
  ManagedTable,
  ManagedTableColumn,
} from '../types/table-column.types';
import { resolveColumnColors } from '../column-colors';
import { sourceLabel } from '../column-summary';
import { ColumnColorPicker } from './column-color-picker';
import { ColumnFormModal } from './column-form-modal';
import { roleRules } from '../role-rules';
import { SortableColumnRow } from './sortable-column-row';
import {
  ColumnCell,
  ColumnTableHeader,
  ConstraintCell,
  EmptyMark,
  NameCell,
  RequiredCell,
  TypeCell,
  UsageCell,
  VisibilityCell,
} from './column-table-cells';
import { useColumnGroups } from '../hooks/use-column-groups';
import { ColumnGroupView } from './column-group-view';

const tableLabels: Record<ManagedTable, string> = {
  facility: 'Cơ sở',
  report: 'Công tác kiểm tra',
  penalty: 'Xử phạt vi phạm',
  outreach: 'Tuyên truyền',
  figures: 'Số liệu ngày',
  schedule: 'Đăng ký lịch kiểm tra',
};

const tables = Object.keys(tableLabels) as ManagedTable[];

const columnCatalogs: Partial<
  Record<ManagedTable, Record<string, SettingsCatalog>>
> = {
  facility: {
    ward: 'wards',
    field: 'field-industry',
    industry: 'field-industry',
  },
  report: { type: 'inspection-types' },
  outreach: { ward: 'wards' },
  schedule: { ward: 'wards', inspectionType: 'inspection-types' },
};

const primaryButton =
  'whitespace-nowrap rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white disabled:opacity-50';
const secondaryButton =
  'whitespace-nowrap rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50';

const viewLabels = { order: 'Thứ tự cột', groups: 'Nhóm cột' };

type SettingsView = keyof typeof viewLabels;

const rowLayout =
  'grid grid-cols-[2rem_minmax(10rem,2fr)_3rem_minmax(9.5rem,1.2fr)_6rem_minmax(4.5rem,0.8fr)_minmax(7rem,1fr)_minmax(7rem,1fr)_5rem_4.5rem_7.5rem] items-center gap-x-3 px-4';

const columnTitles = [
  'Tên cột',
  'Màu',
  'Kiểu dữ liệu',
  'Nguồn',
  'Bắt buộc',
  'Ràng buộc khác',
  'Nhóm',
  'Dữ liệu',
  'Hiển thị',
  'Thao tác',
];

const views = Object.keys(viewLabels) as SettingsView[];

type BulkColor = Extract<ColumnColor, 'auto'> | null;

const bulkColors: { color: BulkColor; label: string }[] = [
  { color: 'auto', label: 'Tự động tất cả' },
  { color: null, label: 'Tắt tất cả' },
];

type ColumnAction =
  | { kind: 'edit'; column: ManagedTableColumn | null }
  | { kind: 'hide'; column: ManagedTableColumn }
  | { kind: 'delete'; column: ManagedTableColumn }
  | { kind: 'colors'; color: BulkColor };

export default function ColumnSettings() {
  const [table, setTable] = useState<ManagedTable>('facility');
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<SettingsView>('order');

  return (
    <div className="space-y-3">
      <p className="text-muted-foreground text-sm">
        Kéo biểu tượng ở đầu dòng để đổi vị trí cột. Cột có sẵn đổi tên và ẩn
        được. Cột tự thêm xóa được khi chưa có dữ liệu.
      </p>
      <ColumnList
        key={table}
        table={table}
        view={view}
        setView={setView}
        busy={busy}
        setBusy={setBusy}
      >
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
  view,
  setView,
  busy,
  setBusy,
  children,
}: {
  children: ReactNode;
  table: ManagedTable;
  view: SettingsView;
  setView: (view: SettingsView) => void;
  busy: boolean;
  setBusy: (busy: boolean) => void;
}) {
  const [rows, setRows] = useState<ManagedTableColumn[] | null>(null);
  const resource = useResource(
    'managed-columns:' + table,
    () => tableColumnApi.listManaged(table),
    { onSuccess: setRows },
  );
  const [groups, setGroups] = useState<ColumnGroup[] | null>(null);
  const groupResource = useColumnGroups(table, { onSuccess: setGroups });
  const [action, setAction] = useState<ColumnAction | null>(null);
  const [openCatalog, setOpenCatalog] = useState<string | null>(null);
  const submitting = useRef(false);
  const toast = useToast();

  async function run(change: () => Promise<void>, title: string) {
    if (submitting.current) return false;
    submitting.current = true;
    setBusy(true);
    try {
      await change();
      setAction(null);
      resource.retry();
      groupResource.retry();
      toast.success({ title, message: 'Đã cập nhật cột dữ liệu.' });
      return true;
    } catch {
      return false;
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  function close() {
    if (!submitting.current) setAction(null);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function moveColumn({ active, over }: DragEndEvent) {
    if (!rows || !over || active.id === over.id || submitting.current) return;
    const reordered = arrayMove(
      rows,
      rows.findIndex(({ id }) => id === active.id),
      rows.findIndex(({ id }) => id === over.id),
    );
    setRows(reordered);
    void run(async () => {
      try {
        await tableColumnApi.reorder(
          table,
          reordered.map(({ id }) => id),
        );
      } catch (error) {
        setRows(rows);
        throw error;
      }
    }, 'Đã sắp xếp cột');
  }

  function setAllColors(color: BulkColor) {
    void run(
      () => tableColumnApi.setColors(table, color),
      color ? 'Đã bật màu tự động' : 'Đã tắt màu các cột',
    );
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
  const shades = resolveColumnColors(list);
  const hasManualColor = list.some(({ color }) => color && color !== 'auto');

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

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Cách sắp xếp"
          className="border-border bg-card inline-flex gap-1 rounded-lg border p-1"
        >
          {views.map((option) => (
            <button
              key={option}
              type="button"
              className={`rounded-md px-3 py-1.5 text-sm font-medium disabled:opacity-50 ${
                view === option
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              aria-pressed={view === option}
              disabled={busy}
              onClick={() => setView(option)}
            >
              {viewLabels[option]}
            </button>
          ))}
        </div>
        <div
          role="group"
          aria-label="Màu cột"
          className="flex flex-wrap items-center gap-2"
        >
          <span className="text-muted-foreground text-sm">Màu cột:</span>
          {bulkColors.map(({ color, label }) => (
            <button
              key={label}
              type="button"
              className={secondaryButton}
              disabled={busy || list.length === 0 || resource.error}
              onClick={() =>
                hasManualColor
                  ? setAction({ kind: 'colors', color })
                  : setAllColors(color)
              }
            >
              {label}
            </button>
          ))}
        </div>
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
      ) : view === 'groups' ? (
        <ColumnGroupView
          table={table}
          groups={groups}
          setGroups={setGroups}
          loadError={groupResource.error && groups === null}
          retry={groupResource.retry}
          columns={list}
          setColumns={setRows}
          busy={busy}
          run={run}
        />
      ) : list.length === 0 ? (
        <p className="text-muted-foreground text-sm">Chưa có cột nào.</p>
      ) : (
        <DndContext
          id={`columns-${table}`}
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={moveColumn}
        >
          <SortableContext
            items={list.map(({ id }) => id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="border-border bg-card overflow-x-auto rounded-xl border">
              <div
                role="table"
                aria-label={`Các cột của bảng ${tableLabels[table]}`}
                className="min-w-[75.5rem]"
              >
                <ColumnTableHeader layout={rowLayout} titles={columnTitles} />
                <div role="rowgroup" className="divide-border divide-y">
                  {list.map((column) => {
                    const hasUsage = column.usageCount > 0;
                    const catalog = column.builtin
                      ? columnCatalogs[table]?.[column.id]
                      : undefined;
                    const catalogOpen = openCatalog === column.id;
                    return (
                      <SortableColumnRow
                        key={column.id}
                        id={column.id}
                        label={column.label}
                        disabled={busy}
                        layout={rowLayout}
                        details={
                          catalog && catalogOpen ? (
                            <CatalogSettings catalog={catalog} />
                          ) : null
                        }
                      >
                        <NameCell column={column} />
                        <div role="cell">
                          <ColumnColorPicker
                            label={`Màu cột ${column.label}`}
                            value={column.color}
                            shade={shades.get(column.id)}
                            disabled={busy}
                            onChange={(color) =>
                              void run(
                                () =>
                                  tableColumnApi.update(table, column.id, {
                                    color,
                                  }),
                                'Đã đổi màu cột',
                              )
                            }
                          />
                        </div>
                        <TypeCell table={table} column={column}>
                          {catalog && (
                            <button
                              type="button"
                              className="text-primary mt-1 inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
                              aria-expanded={catalogOpen}
                              aria-label={`Các mục của ${column.label}`}
                              onClick={() =>
                                setOpenCatalog(catalogOpen ? null : column.id)
                              }
                            >
                              <ListChecks size={16} aria-hidden="true" />
                              {catalogOpen ? 'Đóng các mục' : 'Sửa các mục'}
                            </button>
                          )}
                        </TypeCell>
                        <ColumnCell muted>{sourceLabel(column)}</ColumnCell>
                        <RequiredCell column={column} />
                        <ConstraintCell column={column} />
                        <ColumnCell muted>
                          {groups?.find(({ id }) => id === column.groupId)
                            ?.name ?? <EmptyMark />}
                        </ColumnCell>
                        <UsageCell column={column} />
                        <VisibilityCell column={column} />
                        <div
                          role="cell"
                          className="-ml-2 flex items-center gap-1"
                        >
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
                              column.role && !column.hidden
                                ? setAction({ kind: 'hide', column })
                                : void run(
                                    () =>
                                      tableColumnApi.update(table, column.id, {
                                        hidden: !column.hidden,
                                      }),
                                    column.hidden ? 'Đã hiện cột' : 'Đã ẩn cột',
                                  )
                            }
                          />
                          {!column.builtin && !column.locked && (
                            <RowAction
                              icon={Trash2}
                              label={`Xóa ${column.label}`}
                              hint={
                                hasUsage
                                  ? 'Đang có dữ liệu, chỉ ẩn được'
                                  : 'Xóa'
                              }
                              tone="danger"
                              disabled={busy || hasUsage}
                              onClick={() =>
                                setAction({ kind: 'delete', column })
                              }
                            />
                          )}
                        </div>
                      </SortableColumnRow>
                    );
                  })}
                </div>
              </div>
            </div>
          </SortableContext>
        </DndContext>
      )}

      <ColumnFormModal
        table={table}
        groups={groups}
        columns={list}
        open={action?.kind === 'edit'}
        column={action?.kind === 'edit' ? action.column : null}
        busy={busy}
        onClose={close}
        onSubmit={handleSave}
      />

      {action?.kind === 'colors' && (
        <ConfirmModal
          open
          title="Đổi màu tất cả cột"
          confirmLabel={action.color ? 'Tự động tất cả' : 'Tắt tất cả'}
          loadingLabel="Đang lưu…"
          isLoading={busy}
          onClose={close}
          onConfirm={() => setAllColors(action.color)}
        >
          Các màu đã chọn tay sẽ được thay bằng{' '}
          <strong>{action.color ? 'màu tự động' : 'không màu'}</strong>. Bạn có
          muốn tiếp tục?
        </ConfirmModal>
      )}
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
          {action.column.role && (
            <p className="mt-2">
              Quy tắc sẽ ngừng áp dụng: {roleRules[action.column.role]}.
            </p>
          )}
        </ConfirmModal>
      )}
      {action?.kind === 'hide' && (
        <ConfirmModal
          open
          title="Ẩn cột dữ liệu"
          confirmLabel="Ẩn"
          loadingLabel="Đang ẩn…"
          isLoading={busy}
          onClose={close}
          onConfirm={() =>
            void run(
              () =>
                tableColumnApi.update(table, action.column.id, {
                  hidden: true,
                }),
              'Đã ẩn cột',
            )
          }
        >
          Ẩn cột <strong>{action.column.label}</strong>?
          {action.column.role && (
            <p className="mt-2">
              Quy tắc sẽ ngừng áp dụng: {roleRules[action.column.role]}.
            </p>
          )}
        </ConfirmModal>
      )}
    </div>
  );
}
