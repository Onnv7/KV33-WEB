'use client';
import { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, Plus, Upload } from 'lucide-react';
import { useAuth } from '@/features/auth/context/use-auth';
import {
  accountStatusLabels,
  Role,
  roleLabels,
} from '@/shared/constants/enum.constant';
import { DataTable } from '@/shared/ui/data-table';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import TextInput from '@/shared/ui/text-input';
import DropList from '@/shared/ui/drop-list';
import { useToast } from '@/shared/toast/use-toast';
import {
  accountApi,
  type Account,
  type AccountInput,
  type AccountListItem,
  type AccountPage,
} from '../account.api';
import { AccountFormModal } from './account-form-modal';
import { getAccountColumns } from './account-columns';
import { AccountImportModal } from './account-import-modal';

const excelButton =
  'border-border bg-background hover:bg-muted inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition disabled:opacity-50 sm:w-auto';

export default function AccountScreen() {
  const { user, isLoading } = useAuth();
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [keyword, setKeyword] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    data: AccountPage;
  } | null>(null);
  const [errorKey, setErrorKey] = useState('');
  const [form, setForm] = useState<Account | 'create' | null>(null);
  const [confirm, setConfirm] = useState<{
    kind: 'status' | 'reset';
    account: AccountListItem;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [importing, setImporting] = useState(false);
  const [downloading, setDownloading] = useState<'export' | 'template' | null>(
    null,
  );
  const key = JSON.stringify([page, pageSize, keyword, role, status, revision]);
  useEffect(() => {
    const timer = setTimeout(() => {
      setKeyword(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    if (isLoading || user?.role !== Role.ADMIN) return;
    let active = true;
    accountApi
      .list({ page, pageSize, keyword, role, status })
      .then((data) => {
        if (!active) return;
        if (page > 1 && data.accountList.length === 0) {
          setPage(Math.max(1, data.totalPages));
          return;
        }
        setResult({ key, data });
      })
      .catch(() => {
        if (active) setErrorKey(key);
      });
    return () => {
      active = false;
    };
  }, [isLoading, user?.role, page, pageSize, keyword, role, status, key]);
  const reload = () => setRevision((value) => value + 1);
  const edit = async (item: AccountListItem) => {
    if (busy) return;
    setBusy(true);
    try {
      setForm(await accountApi.get(item.id));
    } catch {
    } finally {
      setBusy(false);
    }
  };
  const save = async (body: AccountInput & { username: string }) => {
    if (busy) return;
    setBusy(true);
    try {
      const { username, ...fields } = body;
      if (form === 'create') {
        if (!fields.role) return;
        await accountApi.create({ username, ...fields, role: fields.role });
        toast.success({
          title: 'Thêm tài khoản',
          message: 'Đã tạo tài khoản. Mật khẩu là mật khẩu mặc định.',
        });
        setPage(1);
      } else if (form) {
        const renamed = username !== form.username;
        await accountApi.update(
          form.id,
          renamed ? { ...fields, username } : fields,
        );
        toast.success({
          title: 'Sửa tài khoản',
          message: renamed
            ? `Đã đổi tên đăng nhập từ ${form.username} sang ${username}.`
            : 'Đã cập nhật tài khoản.',
        });
      }
      setForm(null);
      reload();
    } catch {
    } finally {
      setBusy(false);
    }
  };
  const perform = async () => {
    if (!confirm || busy) return;
    setBusy(true);
    try {
      if (confirm.kind === 'reset')
        await accountApi.resetPassword(confirm.account.id);
      else
        await accountApi.setStatus(
          confirm.account.id,
          confirm.account.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
        );
      toast.success({
        title: 'Tài khoản',
        message:
          confirm.kind === 'reset'
            ? 'Đã đặt lại mật khẩu.'
            : 'Đã cập nhật trạng thái tài khoản.',
      });
      setConfirm(null);
      reload();
    } catch {
    } finally {
      setBusy(false);
    }
  };
  const download = async (kind: 'export' | 'template') => {
    if (downloading) return;
    setDownloading(kind);
    try {
      const excel = await import('../account-excel');
      if (kind === 'template') await excel.downloadAccountTemplate();
      else
        await excel.downloadAccountWorkbook(
          await excel.loadAllAccounts({ keyword, role, status }),
        );
    } catch {
      toast.error({
        title: 'Không thể tải Excel',
        message: 'Không tạo được tệp Excel. Vui lòng thử lại.',
      });
    } finally {
      setDownloading(null);
    }
  };
  if (isLoading) return null;
  if (user?.role !== Role.ADMIN)
    return (
      <div className="text-foreground p-4 text-sm">
        Bạn không có quyền xem trang này.
      </div>
    );
  const columns = getAccountColumns({
    ownId: user.accountId,
    busy,
    onEdit: edit,
    onStatus: (account) => setConfirm({ kind: 'status', account }),
    onReset: (account) => setConfirm({ kind: 'reset', account }),
  });
  const action = confirm?.account.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa';
  return (
    <div className="flex h-full min-w-0 flex-col gap-2">
      <header className="grid shrink-0 grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap sm:justify-end">
        <div className="col-span-2 w-full sm:w-56">
          <TextInput
            variant="compact"
            aria-label="Tìm kiếm tài khoản"
            placeholder="Tìm kiếm tài khoản..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <DropList
          className="w-full min-w-0 sm:w-44"
          value={role}
          onChange={(value) => {
            setRole(value);
            setPage(1);
          }}
          options={[
            { value: '', label: 'Tất cả vai trò' },
            ...Object.values(Role).map((value) => ({
              value,
              label: roleLabels[value],
            })),
          ]}
          showSearch={false}
        />
        <DropList
          className="w-full min-w-0 sm:w-40"
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          options={[
            { value: '', label: 'Tất cả trạng thái' },
            ...Object.entries(accountStatusLabels).map(([value, label]) => ({
              value,
              label,
            })),
          ]}
          showSearch={false}
        />
        <button
          type="button"
          disabled={!!downloading}
          onClick={() => void download('template')}
          className={excelButton}
        >
          <FileSpreadsheet size={16} aria-hidden />
          {downloading === 'template' ? 'Đang tải…' : 'Tải file mẫu'}
        </button>
        <button
          type="button"
          disabled={!!downloading}
          onClick={() => void download('export')}
          className={excelButton}
        >
          <Download size={16} aria-hidden />
          {downloading === 'export' ? 'Đang xuất…' : 'Xuất Excel'}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => setImporting(true)}
          className={`${excelButton} col-span-2 sm:col-span-1`}
        >
          <Upload size={16} aria-hidden />
          Nhập Excel
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => setForm('create')}
          className="col-span-2 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-sm font-medium text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-100 hover:text-emerald-800 active:scale-95 disabled:opacity-50 sm:w-auto sm:justify-start"
        >
          <Plus size={16} />
          Thêm tài khoản
        </button>
      </header>
      {errorKey === key && (
        <div
          role="alert"
          className="border-border bg-card text-destructive flex items-center gap-2 rounded-xl border p-3 text-sm"
        >
          Không thể tải danh sách tài khoản.
          <button
            type="button"
            onClick={reload}
            className="border-border text-foreground hover:bg-muted rounded-lg border px-3 py-1"
          >
            Thử lại
          </button>
        </div>
      )}
      <div className="min-h-96 min-w-0 flex-1">
        <DataTable
          tableId="account-management-table"
          columns={columns}
          data={result?.key === key ? result.data.accountList : []}
          getRowId={(row) => row.id}
          loading={result?.key !== key && errorKey !== key}
          emptyMessage="Chưa có tài khoản nào"
          pagination={{
            page,
            pageSize,
            totalItems: result?.data.totalItems ?? 0,
            onPageChange: setPage,
            onPageSizeChange: (size) => {
              setPageSize(size);
              setPage(1);
            },
          }}
        />
      </div>
      {form && (
        <AccountFormModal
          account={form === 'create' ? null : form}
          own={form !== 'create' && form.id === user.accountId}
          busy={busy}
          onClose={() => setForm(null)}
          onSubmit={save}
        />
      )}
      {importing && (
        <AccountImportModal
          onClose={() => setImporting(false)}
          onImported={() => {
            setImporting(false);
            setPage(1);
            reload();
          }}
        />
      )}
      <ConfirmModal
        open={!!confirm}
        title={
          confirm?.kind === 'reset' ? 'Đặt lại mật khẩu' : `${action} tài khoản`
        }
        confirmLabel={confirm?.kind === 'reset' ? 'Đặt lại mật khẩu' : action}
        loadingLabel="Đang xử lý..."
        isLoading={busy}
        onConfirm={perform}
        onClose={() => setConfirm(null)}
      >
        {confirm?.kind === 'reset'
          ? 'Mật khẩu của tài khoản sẽ được đặt về mật khẩu mặc định.'
          : `Bạn có chắc chắn muốn ${action.toLowerCase()} tài khoản ${confirm?.account.username} không?`}
      </ConfirmModal>
    </div>
  );
}
