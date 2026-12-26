'use client';

import { RowAction } from '@/shared/ui/row-action';
import { Eye, EyeOff, Pencil, Trash2 } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { Badge } from '@/shared/ui/badge';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { Modal } from '@/shared/ui/modal';
import TextInput from '@/shared/ui/text-input';
import { catalogApi } from '../catalog.api';
import type { AdminCatalogItem, Catalog } from '../types/catalog.types';

const catalogLabels = {
  'inspection-types': 'Loại kiểm tra',
  'coordinating-agencies': 'Cơ quan phối hợp',
} satisfies Record<Catalog, string>;

const catalogs = Object.keys(catalogLabels) as Catalog[];
const primaryButton =
  'whitespace-nowrap rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white disabled:opacity-50';
const secondaryButton =
  'whitespace-nowrap rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50';

type CatalogAction =
  | { kind: 'edit'; item?: AdminCatalogItem }
  | { kind: 'delete'; item: AdminCatalogItem };

export default function CatalogSettings() {
  const [catalog, setCatalog] = useState<Catalog>('inspection-types');
  const [busy, setBusy] = useState(false);

  return (
    <div className="space-y-3">
      <div role="group" aria-label="Danh mục" className="flex flex-wrap gap-2">
        {catalogs.map((option) => (
          <button
            key={option}
            type="button"
            className={catalog === option ? primaryButton : secondaryButton}
            aria-pressed={catalog === option}
            disabled={busy}
            onClick={() => setCatalog(option)}
          >
            {catalogLabels[option]}
          </button>
        ))}
      </div>
      <CatalogTable
        key={catalog}
        catalog={catalog}
        busy={busy}
        setBusy={setBusy}
      />
    </div>
  );
}

function CatalogTable({
  catalog,
  busy,
  setBusy,
}: {
  catalog: Catalog;
  busy: boolean;
  setBusy: (busy: boolean) => void;
}) {
  const items = useResource('admin-catalog:' + catalog, () =>
    catalogApi.listAll(catalog),
  );
  const [action, setAction] = useState<CatalogAction | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const submitting = useRef(false);
  const toast = useToast();

  async function run(change: () => Promise<void>, title: string) {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    try {
      await change();
      setAction(null);
      items.retry();
      toast.success({ title, message: 'Đã cập nhật danh mục.' });
    } catch {
      return;
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  function edit(item?: AdminCatalogItem) {
    setError('');
    setName(item?.name ?? '');
    setAction({ kind: 'edit', item });
  }

  function close() {
    if (!submitting.current) setAction(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || action?.kind !== 'edit') return;
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Vui lòng nhập tên.');
      return;
    }
    const id = action.item?.id;
    void run(
      () =>
        id
          ? catalogApi.update(catalog, id, { name: trimmedName })
          : catalogApi.create(catalog, trimmedName),
      id ? 'Đã đổi tên mục' : 'Đã thêm mục',
    );
  }

  const columns: ColumnDef<AdminCatalogItem>[] = [
    {
      id: 'name',
      header: 'Tên',
      cell: ({ name }) => (
        <span className="block max-w-[min(45rem,60vw)] wrap-anywhere whitespace-normal">
          {name}
        </span>
      ),
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: ({ isActive }) => (
        <Badge tone={isActive ? 'emerald' : 'neutral'}>
          {isActive ? 'Đang hiện' : 'Đang ẩn'}
        </Badge>
      ),
    },
    {
      id: 'inUse',
      header: 'Đã dùng',
      cell: ({ inUse }) => (inUse ? 'Có' : 'Không'),
    },
    {
      id: 'actions',
      header: 'Thao tác',
      width: '11rem',
      hideable: false,
      cell: (item) => (
        <div className="flex gap-2">
          <RowAction
            icon={Pencil}
            label={`Đổi tên ${item.name}`}
            hint="Đổi tên"
            disabled={busy}
            onClick={() => edit(item)}
          />
          <RowAction
            icon={item.isActive ? EyeOff : Eye}
            label={`${item.isActive ? 'Ẩn' : 'Hiện'} ${item.name}`}
            hint={item.isActive ? 'Ẩn' : 'Hiện'}
            tone="warning"
            disabled={busy}
            onClick={() =>
              void run(
                () =>
                  catalogApi.update(catalog, item.id, {
                    isActive: !item.isActive,
                  }),
                item.isActive ? 'Đã ẩn mục' : 'Đã hiện mục',
              )
            }
          />
          <RowAction
            icon={Trash2}
            label={`Xóa ${item.name}`}
            hint={
              item.inUse
                ? 'Mục đang được dùng nên không xóa được, bạn có thể ẩn đi.'
                : 'Xóa'
            }
            tone="danger"
            disabled={busy || item.inUse}
            onClick={() => setAction({ kind: 'delete', item })}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button
          type="button"
          className={primaryButton}
          disabled={busy || items.loading || items.error}
          onClick={() => edit()}
        >
          Thêm mục
        </button>
      </div>
      {items.error ? (
        <div role="alert" className="space-y-2 text-sm">
          <p>Không tải được danh mục.</p>
          <button
            type="button"
            onClick={items.retry}
            className={secondaryButton}
          >
            Thử lại
          </button>
        </div>
      ) : (
        <div className="h-[min(55vh,32rem)] min-h-72">
          <DataTable
            tableId={catalog}
            columns={columns}
            data={items.data ?? []}
            loading={items.loading}
            getRowId={({ id }) => id}
            emptyMessage="Danh mục chưa có mục nào."
          />
        </div>
      )}
      {action?.kind === 'edit' && (
        <Modal
          open
          fitContent
          title={action.item ? 'Đổi tên mục' : 'Thêm mục'}
          maxWidth="max-w-md"
          onClose={close}
        >
          <form noValidate onSubmit={submit} className="space-y-4">
            <TextInput
              id="item-name"
              variant="compact"
              label="Tên"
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
          title="Xóa mục"
          confirmLabel="Xóa"
          loadingLabel="Đang xóa…"
          isLoading={busy}
          onClose={close}
          onConfirm={() =>
            void run(
              () => catalogApi.remove(catalog, action.item.id),
              'Đã xóa mục',
            )
          }
        >
          Xóa <strong>{action.item.name}</strong>?
        </ConfirmModal>
      )}
    </div>
  );
}
