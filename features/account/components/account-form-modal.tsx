'use client';
import { useDirtyClose } from '@/shared/hooks/use-dirty-close';
import { useState, type FormEvent } from 'react';
import { Modal } from '@/shared/ui/modal';
import TextInput from '@/shared/ui/text-input';
import DropList from '@/shared/ui/drop-list';
import { FieldTitleForm } from '@/shared/ui/field-title-form';
import { Role, roleLabels } from '@/shared/constants/enum.constant';
import { validateContact } from '@/features/profile/validation';
import type { Account, AccountInput } from '../account.api';
import { RankInput } from '@/features/profile/components/rank-input';

export function AccountFormModal({
  account,
  own,
  busy,
  onClose,
  onSubmit,
}: {
  account: Account | null;
  own: boolean;
  busy: boolean;
  onClose: () => void;
  onSubmit: (body: AccountInput & { username: string }) => Promise<void>;
}) {
  const [username, setUsername] = useState(account?.username ?? '');
  const [firstName, setFirstName] = useState(account?.firstName ?? '');
  const [lastName, setLastName] = useState(account?.lastName ?? '');
  const [email, setEmail] = useState(account?.email ?? '');
  const [phoneNumber, setPhoneNumber] = useState(account?.phoneNumber ?? '');
  const [birthDate, setBirthDate] = useState(
    account?.birthDate?.slice(0, 10) ?? '',
  );
  const [rank, setRank] = useState(account?.rank ?? '');
  const [role, setRole] = useState<Role | null>(account?.role ?? null);
  const [error, setError] = useState('');
  const guard = useDirtyClose(
    username !== (account?.username ?? '') ||
      firstName !== (account?.firstName ?? '') ||
      lastName !== (account?.lastName ?? '') ||
      email !== (account?.email ?? '') ||
      phoneNumber !== (account?.phoneNumber ?? '') ||
      birthDate !== (account?.birthDate?.slice(0, 10) ?? '') ||
      rank !== (account?.rank ?? '') ||
      role !== (account?.role ?? null),
    onClose,
  );
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const name = username.trim();
    if (
      (!account || name !== account.username) &&
      (name.length < 4 || name.length > 50 || !/^[a-zA-Z0-9._]+$/.test(name))
    ) {
      setError(
        'Tên đăng nhập phải có 4–50 ký tự, chỉ gồm chữ, số, dấu chấm và gạch dưới.',
      );
      return;
    }
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      firstName.trim().length > 50 ||
      lastName.trim().length > 50
    ) {
      setError('Họ và tên là bắt buộc, mỗi trường tối đa 50 ký tự.');
      return;
    }
    if (!rank.trim()) {
      setError('Vui lòng nhập cấp bậc.');
      return;
    }
    const contactError = validateContact(email.trim(), phoneNumber.trim());
    if (contactError) {
      setError(contactError);
      return;
    }
    if (!role && !own) {
      setError('Vui lòng chọn vai trò.');
      return;
    }
    setError('');
    await onSubmit({
      username: name,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim() || null,
      phoneNumber: phoneNumber.trim() || null,
      birthDate: birthDate || null,
      rank: rank.trim(),
      role,
    });
  };
  return (
    <>
      <Modal
        open
        onClose={() => {
          if (!busy) guard.close();
        }}
        title={account ? 'Sửa tài khoản' : 'Thêm tài khoản'}
        maxWidth="max-w-2xl"
        showCloseButton={!busy}
        fitContent
      >
        <form onSubmit={submit} noValidate className="space-y-4">
          <TextInput
            id="account-username"
            variant="compact"
            label="Tên đăng nhập"
            required
            disabled={busy}
            value={username}
            maxLength={50}
            onChange={(e) => setUsername(e.target.value)}
          />
          {account && username.trim() !== account.username && (
            <p className="text-muted-foreground -mt-2 text-xs">
              Sau khi đổi, cán bộ đăng nhập bằng tên mới với mật khẩu cũ.
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              id="account-last-name"
              variant="compact"
              label="Họ"
              required
              maxLength={50}
              disabled={busy}
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
            <TextInput
              id="account-first-name"
              variant="compact"
              label="Tên"
              required
              maxLength={50}
              disabled={busy}
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <RankInput
              id="account-rank"
              value={rank}
              disabled={busy}
              onChange={setRank}
            />
            <TextInput
              id="account-email"
              variant="compact"
              label="Email"
              type="email"
              disabled={busy}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <TextInput
              id="account-phone"
              variant="compact"
              label="Số điện thoại"
              disabled={busy}
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
            <TextInput
              id="account-birth-date"
              variant="compact"
              label="Ngày sinh"
              type="date"
              disabled={busy}
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
            <FieldTitleForm label="Vai trò" htmlFor="account-role" required>
              <DropList
                id="account-role"
                value={role ?? ''}
                disabled={busy || own}
                options={Object.values(Role).map((value) => ({
                  value,
                  label: roleLabels[value],
                }))}
                onChange={(value) => setRole(value as Role)}
                showSearch={false}
              />
            </FieldTitleForm>
          </div>
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={guard.close}
              className="border-border text-foreground hover:bg-muted inline-flex h-10 items-center rounded-lg border px-4 text-sm font-medium transition disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={busy}
              className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-white transition disabled:opacity-50"
            >
              {busy ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      </Modal>
      {guard.confirmation}
    </>
  );
}
