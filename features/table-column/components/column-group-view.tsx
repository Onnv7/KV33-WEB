'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { applyContainers, UNGROUPED_ID } from '../group-layout';
import { tableColumnApi } from '../table-column.api';
import type {
  ColumnGroup,
  ColumnGroupLayout,
  ManagedTable,
  ManagedTableColumn,
} from '../types/table-column.types';
import { ColumnGroupBoard } from './column-group-board';
import { ColumnGroupNameModal } from './column-group-name-modal';

const maxGroups = 20;

type GroupAction =
  | { kind: 'name'; group: ColumnGroup | null }
  | { kind: 'delete'; group: ColumnGroup };

export function ColumnGroupView({
  table,
  groups,
  setGroups,
  loadError,
  retry,
  columns,
  setColumns,
  busy,
  run,
}: {
  table: ManagedTable;
  groups: ColumnGroup[] | null;
  setGroups: (groups: ColumnGroup[]) => void;
  loadError: boolean;
  retry: () => void;
  columns: ManagedTableColumn[];
  setColumns: (columns: ManagedTableColumn[]) => void;
  busy: boolean;
  run: (change: () => Promise<void>, title: string) => Promise<boolean>;
}) {
  const [action, setAction] = useState<GroupAction | null>(null);

  function close() {
    if (!busy) setAction(null);
  }

  async function apply(change: () => Promise<void>, title: string) {
    if (await run(change, title)) setAction(null);
  }

  function arrange(containers: ColumnGroupLayout[]) {
    if (!groups) return;
    const layout = containers.filter(({ id }) => id !== UNGROUPED_ID);
    setGroups(
      layout.flatMap(({ id }) => groups.find((group) => group.id === id) ?? []),
    );
    setColumns(applyContainers(columns, containers));
    void run(async () => {
      try {
        await tableColumnApi.arrangeGroups(table, layout);
      } catch (error) {
        setGroups(groups);
        setColumns(columns);
        throw error;
      }
    }, 'Đã sắp xếp nhóm cột');
  }

  if (loadError)
    return (
      <div role="alert" className="space-y-2 text-sm">
        <p>Không tải được danh sách nhóm cột.</p>
        <button
          type="button"
          className="border-border hover:bg-muted rounded-lg border px-3 py-2 font-medium"
          onClick={retry}
        >
          Thử lại
        </button>
      </div>
    );
  if (!groups)
    return (
      <p role="status" className="text-muted-foreground text-sm">
        Đang tải danh sách nhóm cột…
      </p>
    );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground text-sm">
          Cột có sẵn giữ vị trí riêng trong biểu mẫu nên không xếp vào nhóm.
        </p>
        <button
          type="button"
          className="border-border hover:bg-muted inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium disabled:opacity-50"
          disabled={busy || groups.length >= maxGroups}
          onClick={() => setAction({ kind: 'name', group: null })}
        >
          <Plus size={16} aria-hidden="true" />
          Thêm nhóm
        </button>
      </div>

      <ColumnGroupBoard
        table={table}
        groups={groups}
        columns={columns}
        disabled={busy}
        onArrange={arrange}
        onRename={(group) => setAction({ kind: 'name', group })}
        onDelete={(group) => setAction({ kind: 'delete', group })}
      />

      {action?.kind === 'name' && (
        <ColumnGroupNameModal
          group={action.group}
          busy={busy}
          onClose={close}
          onSubmit={(name) => {
            const { group } = action;
            void apply(
              () =>
                group
                  ? tableColumnApi.renameGroup(table, group.id, name)
                  : tableColumnApi.createGroup(table, name),
              group ? 'Đã đổi tên nhóm' : 'Đã thêm nhóm',
            );
          }}
        />
      )}
      {action?.kind === 'delete' && (
        <ConfirmModal
          open
          title="Xóa nhóm cột"
          confirmLabel="Xóa"
          loadingLabel="Đang xóa…"
          isLoading={busy}
          onClose={close}
          onConfirm={() =>
            void apply(
              () => tableColumnApi.removeGroup(table, action.group.id),
              'Đã xóa nhóm',
            )
          }
        >
          Xóa nhóm <strong>{action.group.name}</strong>?
          <p className="mt-2">
            Các cột trong nhóm và dữ liệu vẫn được giữ, cột chuyển về
            &quot;Thông tin bổ sung&quot;.
          </p>
        </ConfirmModal>
      )}
    </div>
  );
}
