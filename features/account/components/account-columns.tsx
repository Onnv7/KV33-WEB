import { Lock, Unlock, Pencil, KeyRound } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { RowAction } from '@/shared/ui/row-action';
import { formatDate } from '@/shared/format-date';
import {
  accountStatusLabels,
  roleLabels,
  roleTones,
} from '@/shared/constants/enum.constant';
import type { ColumnDef } from '@/shared/ui/data-table';
import type { AccountListItem } from '../account.api';

export function getAccountColumns({
  ownId,
  busy,
  onEdit,
  onStatus,
  onReset,
}: {
  ownId: string;
  busy: boolean;
  onEdit: (account: AccountListItem) => void;
  onStatus: (account: AccountListItem) => void;
  onReset: (account: AccountListItem) => void;
}): ColumnDef<AccountListItem>[] {
  return [
    {
      id: 'username',
      header: 'Tên đăng nhập',
      width: '160px',
      cell: (row) => row.username,
    },
    {
      id: 'name',
      header: 'Họ và tên',
      width: '180px',
      cell: (row) => `${row.lastName} ${row.firstName}`,
    },
    {
      id: 'role',
      header: 'Vai trò',
      width: '150px',
      cell: (row) =>
        row.role ? (
          <Badge tone={roleTones[row.role]}>{roleLabels[row.role]}</Badge>
        ) : (
          '—'
        ),
    },
    {
      id: 'rank',
      header: 'Cấp bậc',
      width: '120px',
      cell: (row) => row.rank || '—',
    },
    {
      id: 'email',
      header: 'Email',
      width: '180px',
      cell: (row) => row.email || '—',
    },
    {
      id: 'phoneNumber',
      header: 'Số điện thoại',
      width: '140px',
      cell: (row) => row.phoneNumber || '—',
    },
    {
      id: 'status',
      header: 'Trạng thái',
      width: '130px',
      cell: (row) => (
        <Badge tone={row.status === 'ACTIVE' ? 'emerald' : 'neutral'}>
          {accountStatusLabels[row.status]}
        </Badge>
      ),
    },
    {
      id: 'createdAt',
      header: 'Ngày tạo',
      width: '140px',
      cell: (row) => formatDate(row.createdAt, 'local'),
    },
    {
      id: 'actions',
      header: 'Thao tác',
      width: '140px',
      align: 'center',
      hideable: false,
      cell: (row) => (
        <div className="flex w-full items-center justify-center gap-1">
          <RowAction
            icon={Pencil}
            label={`Sửa ${row.username}`}
            hint="Sửa"
            disabled={busy}
            onClick={() => onEdit(row)}
          />
          {(row.id !== ownId || row.status === 'INACTIVE') && (
            <RowAction
              icon={row.status === 'ACTIVE' ? Lock : Unlock}
              label={`${row.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'} ${row.username}`}
              hint={row.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}
              tone="warning"
              disabled={busy}
              onClick={() => onStatus(row)}
            />
          )}
          <RowAction
            icon={KeyRound}
            label={`Đặt lại mật khẩu ${row.username}`}
            hint="Đặt lại mật khẩu"
            disabled={busy}
            onClick={() => onReset(row)}
          />
        </div>
      ),
    },
  ];
}
