'use client';
import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { useDirtyClose } from '@/shared/hooks/use-dirty-close';
import { useToast } from '@/shared/toast/use-toast';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { Modal } from '@/shared/ui/modal';
import { accountApi, type ImportCheckRow } from '../account.api';
import type { ParsedAccountRow } from '../account-excel';

type PreviewRow = ParsedAccountRow & { action?: ImportCheckRow['action'] };

const previewColumns: ColumnDef<PreviewRow>[] = [
  { id: 'number', header: 'Dòng', width: '70px', cell: (row) => row.number },
  {
    id: 'result',
    header: 'Kết quả',
    width: '240px',
    cell: (row) =>
      row.error ? (
        <span className="text-destructive whitespace-normal">
          Lỗi: {row.error}
        </span>
      ) : (
        <span className="text-emerald-700">
          {row.action === 'update' ? 'Cập nhật' : 'Tạo mới'}
        </span>
      ),
  },
  {
    id: 'username',
    header: 'Tên đăng nhập',
    width: '160px',
    cell: (row) => row.values.username || '—',
  },
  {
    id: 'name',
    header: 'Họ và tên',
    width: '180px',
    cell: (row) =>
      `${row.values.lastName} ${row.values.firstName}`.trim() || '—',
  },
  {
    id: 'role',
    header: 'Vai trò',
    width: '150px',
    cell: (row) => row.values.role || '—',
  },
  {
    id: 'status',
    header: 'Trạng thái',
    width: '130px',
    cell: (row) => row.values.status || '—',
  },
  {
    id: 'email',
    header: 'Email',
    width: '200px',
    cell: (row) => row.values.email || '—',
  },
  {
    id: 'phoneNumber',
    header: 'Số điện thoại',
    width: '140px',
    cell: (row) => row.values.phoneNumber || '—',
  },
  {
    id: 'birthDate',
    header: 'Ngày sinh',
    width: '120px',
    cell: (row) => row.values.birthDate || '—',
  },
];

const fieldErrors = [
  ['username', 'Tên đăng nhập không hợp lệ'],
  ['firstName', 'Tên không hợp lệ hoặc còn thiếu'],
  ['lastName', 'Họ không hợp lệ hoặc còn thiếu'],
  ['email', 'Email không hợp lệ'],
  ['phoneNumber', 'Số điện thoại không hợp lệ'],
  ['birthDate', 'Ngày sinh không hợp lệ'],
  ['role', 'Vai trò không hợp lệ hoặc còn thiếu'],
  ['status', 'Trạng thái không hợp lệ'],
];

function describeError(error?: string) {
  if (!error) return undefined;
  if (error === 'Duplicate username') return 'Trùng tên đăng nhập trong tệp';
  const matched = fieldErrors.filter(([field]) => error.includes(field));
  if (matched.length) return matched.map(([, label]) => label).join('; ');
  if (error === 'Invalid role') return 'Vai trò không hợp lệ';
  if (error === 'Invalid status') return 'Trạng thái không hợp lệ';
  return 'Dữ liệu không hợp lệ';
}

async function checkRows(rows: ParsedAccountRow[]): Promise<PreviewRow[]> {
  const candidates = rows.filter((row) => !row.error);
  if (!candidates.length) return rows;
  const results = await accountApi.checkImport(
    candidates.map((row) => row.data),
  );
  const byNumber = new Map(
    candidates.map((row, index) => [row.number, results[index]]),
  );
  return rows.map((row) => {
    const result = byNumber.get(row.number);
    return result
      ? { ...row, action: result.action, error: describeError(result.error) }
      : row;
  });
}

export function AccountImportModal({
  onClose,
  onImported,
}: {
  onClose: () => void;
  onImported: () => void;
}) {
  const toast = useToast();
  const version = useRef(0);
  const [fileName, setFileName] = useState('');
  const [rows, setRows] = useState<PreviewRow[]>([]);
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const guard = useDirtyClose(Boolean(fileName), onClose);
  const valid = rows.filter((row) => row.action && !row.error);
  const invalid = rows.filter((row) => row.error).length;

  async function read(file: File) {
    const request = ++version.current;
    setFileName(file.name);
    setRows([]);
    setMessage('');
    setChecking(true);
    try {
      const { parseAccountFile, AccountFileError } =
        await import('../account-excel');
      try {
        const checked = await checkRows(await parseAccountFile(file));
        if (version.current === request) setRows(checked);
      } catch (error) {
        if (version.current === request)
          setMessage(
            error instanceof AccountFileError
              ? error.message
              : 'Không thể kiểm tra tệp. Vui lòng kiểm tra định dạng và thử lại.',
          );
      }
    } catch {
      if (version.current === request)
        setMessage('Không thể đọc tệp. Vui lòng thử lại.');
    } finally {
      if (version.current === request) setChecking(false);
    }
  }

  async function save() {
    if (saving || !valid.length) return;
    setSaving(true);
    setMessage('');
    try {
      const { created, updated } = await accountApi.importAccounts(
        valid.map((row) => row.data),
      );
      toast.success({
        title: 'Nhập tài khoản',
        message: `Đã tạo ${created} và cập nhật ${updated} tài khoản.`,
      });
      onImported();
    } catch {
      setMessage(
        'Không thể nhập tài khoản. Vui lòng xem lại các dòng bên dưới và danh sách trước khi thử lại.',
      );
      try {
        setRows(await checkRows(rows.map((row) => ({ ...row }))));
      } catch {}
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Modal
        open
        title="Nhập Excel"
        maxWidth="max-w-5xl"
        fitContent
        showCloseButton={!saving}
        onClose={() => {
          if (!saving) guard.close();
        }}
      >
        <div className="space-y-4 text-sm">
          <p className="text-muted-foreground">
            Chọn tệp .xlsx tối đa 5 MB, không quá 500 dòng. Ô trống giữ nguyên
            thông tin của tài khoản đã có. Tài khoản mới dùng mật khẩu mặc định.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="border-border bg-background hover:bg-muted inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium transition">
              <Upload size={16} aria-hidden />
              Chọn tệp
              <input
                type="file"
                accept=".xlsx"
                className="sr-only"
                disabled={saving}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = '';
                  if (file) void read(file);
                }}
              />
            </label>
            {fileName && <span className="break-all">{fileName}</span>}
            {checking && <span role="status">Đang kiểm tra tệp…</span>}
          </div>
          {message && (
            <p className="text-destructive" role="alert">
              {message}
            </p>
          )}
          {rows.length > 0 && (
            <>
              <p>
                {valid.length} dòng hợp lệ, {invalid} dòng lỗi.
              </p>
              <div className="flex h-[42vh] min-h-64 flex-col">
                <DataTable
                  tableId="account-import-preview"
                  columns={previewColumns}
                  data={rows}
                  getRowId={(row) => String(row.number)}
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={saving || checking || !valid.length}
                  onClick={() => void save()}
                  className="bg-primary hover:bg-primary-hover inline-flex h-9 items-center justify-center rounded-lg px-4 text-sm font-medium text-white transition disabled:opacity-50"
                >
                  {saving ? 'Đang nhập…' : `Nhập ${valid.length} dòng`}
                </button>
              </div>
            </>
          )}
        </div>
      </Modal>
      {guard.confirmation}
    </>
  );
}
