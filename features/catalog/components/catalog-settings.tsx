'use client';

import { useDirtyClose } from '@/shared/hooks/use-dirty-close';
import { RowAction } from '@/shared/ui/row-action';
import { Eye, EyeOff, Pencil, Trash2 } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { Badge } from '@/shared/ui/badge';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import DropList from '@/shared/ui/drop-list';
import { Modal } from '@/shared/ui/modal';
import TextInput from '@/shared/ui/text-input';
import {
  industryAdminApi,
  type IndustryList,
} from '@/features/industry/industry.api';
import { catalogApi } from '../catalog.api';
import type { Catalog } from '../types/catalog.types';

const primaryButton =
  'whitespace-nowrap rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white disabled:opacity-50';
const secondaryButton =
  'whitespace-nowrap rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50';

const inUseHint = 'Đang có dữ liệu, chỉ có thể ẩn';

export type SettingsCatalog = Catalog | 'field-industry';
type ManagedList = Catalog | IndustryList;

type ListRow = {
  id: string;
  name: string;
  isActive: boolean;
  inUse: boolean;
  code?: string;
  fieldId?: string;
  fieldName?: string;
};

type ListAction =
  | { kind: 'edit'; item?: ListRow }
  | { kind: 'delete'; item: ListRow };

const industryTabs: { list: IndustryList; label: string }[] = [
  { list: 'fields', label: 'Lĩnh vực' },
  { list: 'industries', label: 'Ngành nghề' },
];

function isIndustryList(list: ManagedList): list is IndustryList {
  return list === 'fields' || list === 'industries';
}

const listApi = {
  rows(list: ManagedList): Promise<ListRow[]> {
    return isIndustryList(list)
      ? industryAdminApi.list(list)
      : catalogApi.listAll(list);
  },
  create(list: ManagedList, item: Omit<ListRow, 'id' | 'isActive' | 'inUse'>) {
    return isIndustryList(list)
      ? industryAdminApi.create(list, {
          name: item.name,
          fieldId: item.fieldId,
        })
      : catalogApi.create(list, item.name);
  },
  update(
    list: ManagedList,
    id: string,
    change: { name?: string; isActive?: boolean; fieldId?: string },
  ) {
    return isIndustryList(list)
      ? industryAdminApi.update(list, id, change)
      : catalogApi.update(list, id, {
          name: change.name,
          isActive: change.isActive,
        });
  },
  remove(list: ManagedList, id: string) {
    return isIndustryList(list)
      ? industryAdminApi.remove(list, id)
      : catalogApi.remove(list, id);
  },
};

export default function CatalogSettings({
  catalog,
}: {
  catalog: SettingsCatalog;
}) {
  const [tab, setTab] = useState<IndustryList>('fields');
  if (catalog !== 'field-industry') return <ListSettings list={catalog} />;
  return (
    <div className="space-y-3">
      <div
        role="group"
        aria-label="Danh mục"
        className="border-border bg-card inline-flex gap-1 rounded-lg border p-1"
      >
        {industryTabs.map(({ list, label }) => (
          <button
            key={list}
            type="button"
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              tab === list
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            aria-pressed={tab === list}
            onClick={() => setTab(list)}
          >
            {label}
          </button>
        ))}
      </div>
      <ListSettings key={tab} list={tab} />
    </div>
  );
}

function ListSettings({ list }: { list: ManagedList }) {
  const [busy, setBusy] = useState(false);
  const items = useResource('admin-catalog:' + list, () => listApi.rows(list));
  const fields = useResource(
    list === 'industries' ? 'admin-catalog:fields' : null,
    () => industryAdminApi.list('fields'),
  );
  const [fieldFilter, setFieldFilter] = useState('');
  const [action, setAction] = useState<ListAction | null>(null);
  const [name, setName] = useState('');
  const [fieldId, setFieldId] = useState('');
  const [error, setError] = useState('');
  const submitting = useRef(false);
  const toast = useToast();
  const hasCode = isIndustryList(list);
  const withField = list === 'industries';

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

  function edit(item?: ListRow) {
    setError('');
    setName(item?.name ?? '');
    setFieldId(item?.fieldId ?? fieldFilter);
    setAction({ kind: 'edit', item });
  }

  function close() {
    if (!submitting.current) setAction(null);
  }

  const editing = action?.kind === 'edit' ? action : null;
  const guard = useDirtyClose(
    !!editing &&
      (name !== (editing.item?.name ?? '') ||
        (withField && fieldId !== (editing.item?.fieldId ?? fieldFilter))),
    close,
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !editing) return;
    const trimmedName = name.trim();
    const item = editing.item;
    if (!trimmedName) {
      setError('Vui lòng nhập tên.');
      return;
    }
    if (withField && !fieldId) {
      setError('Vui lòng chọn lĩnh vực.');
      return;
    }
    void run(
      () =>
        item
          ? listApi.update(list, item.id, {
              name: trimmedName,
              ...(withField && { fieldId }),
            })
          : listApi.create(list, {
              name: trimmedName,
              fieldId: withField ? fieldId : undefined,
            }),
      item ? 'Đã cập nhật mục' : 'Đã thêm mục',
    );
  }

  const fieldOptions = (fields.data ?? []).map((field) => ({
    value: field.id,
    label: field.isActive ? field.name : field.name + ' (đã ẩn)',
  }));
  const pickerOptions = (fields.data ?? [])
    .filter((field) => field.isActive || field.id === editing?.item?.fieldId)
    .map(({ id, name }) => ({ value: id, label: name }));
  const rows = (items.data ?? []).filter(
    (item) => !fieldFilter || item.fieldId === fieldFilter,
  );

  const columns: ColumnDef<ListRow>[] = [
    ...(hasCode
      ? [
          {
            id: 'code',
            header: 'Mã',
            width: '7rem',
            cell: ({ code }: ListRow) => code,
          },
        ]
      : []),
    {
      id: 'name',
      header: 'Tên',
      cell: ({ name }) => (
        <span className="block max-w-[min(45rem,60vw)] wrap-anywhere whitespace-normal">
          {name}
        </span>
      ),
    },
    ...(withField
      ? [
          {
            id: 'field',
            header: 'Lĩnh vực',
            cell: ({ fieldName }: ListRow) => (
              <span className="block max-w-[min(24rem,40vw)] wrap-anywhere whitespace-normal">
                {fieldName}
              </span>
            ),
          },
        ]
      : []),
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
            label={`${withField ? 'Sửa' : 'Đổi tên'} ${item.name}`}
            hint={withField ? 'Sửa' : 'Đổi tên'}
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
                  listApi.update(list, item.id, { isActive: !item.isActive }),
                item.isActive ? 'Đã ẩn mục' : 'Đã hiện mục',
              )
            }
          />
          <RowAction
            icon={Trash2}
            label={`Xóa ${item.name}`}
            hint={item.inUse ? inUseHint : 'Xóa'}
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        {withField ? (
          <DropList
            value={fieldFilter}
            onChange={setFieldFilter}
            options={[{ value: '', label: 'Tất cả lĩnh vực' }, ...fieldOptions]}
            placeholder="Lọc theo lĩnh vực"
            ariaLabel="Lọc theo lĩnh vực"
            showSearch
            className="w-full max-w-sm"
          />
        ) : (
          <span />
        )}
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
            tableId={list}
            columns={columns}
            data={rows}
            loading={items.loading}
            getRowId={({ id }) => id}
            emptyMessage="Danh mục chưa có mục nào."
          />
        </div>
      )}
      {editing && (
        <Modal
          open
          fitContent
          title={
            editing.item ? (withField ? 'Sửa mục' : 'Đổi tên mục') : 'Thêm mục'
          }
          maxWidth="max-w-md"
          onClose={guard.close}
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
            {withField && (
              <div className="space-y-1.5">
                <span className="text-sm font-medium">
                  Lĩnh vực <span className="text-destructive">*</span>
                </span>
                <DropList
                  value={fieldId}
                  onChange={(value) => {
                    setFieldId(value);
                    setError('');
                  }}
                  options={pickerOptions}
                  placeholder="Chọn lĩnh vực"
                  ariaLabel="Lĩnh vực"
                  showSearch
                  disabled={busy}
                  className="w-full"
                />
              </div>
            )}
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
                onClick={guard.close}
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
      {guard.confirmation}
      {action?.kind === 'delete' && (
        <ConfirmModal
          open
          title="Xóa mục"
          confirmLabel="Xóa"
          loadingLabel="Đang xóa…"
          isLoading={busy}
          onClose={close}
          onConfirm={() =>
            void run(() => listApi.remove(list, action.item.id), 'Đã xóa mục')
          }
        >
          Xóa <strong>{action.item.name}</strong>?
        </ConfirmModal>
      )}
    </div>
  );
}
