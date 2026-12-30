'use client';

import { useState, type FormEvent } from 'react';
import { authApi } from '../auth.api';
import { validatePassword } from '@/features/profile/validation';
import TextInput from '@/shared/ui/text-input';

export function FirstPasswordChange({ logout, onSuccess }: { logout: () => void; onSuccess: () => Promise<void> }) {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [changed, setChanged] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    const validationError = changed ? '' : validatePassword(oldPassword, newPassword, confirmation);
    if (validationError) {
      setError(validationError);
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (!changed) {
        await authApi.changePassword({ oldPassword, newPassword });
        setChanged(true);
      }
      await onSuccess();
    } catch {
      setError(changed ? 'Không thể tải thông tin tài khoản. Vui lòng thử lại.' : 'Không thể đổi mật khẩu. Vui lòng kiểm tra và thử lại.');
    } finally {
      setSaving(false);
    }
  }

  return <main className="bg-background fixed inset-0 z-50 flex items-center justify-center overflow-auto p-4">
    <form onSubmit={submit} noValidate className="border-border w-full max-w-md space-y-4 rounded-xl border p-6 shadow-sm">
      <h1 className="text-xl font-semibold">Đổi mật khẩu lần đầu</h1>
      <p className="text-muted-foreground text-sm">Vui lòng đổi mật khẩu trước khi tiếp tục.</p>
      {!changed && <>
        <TextInput label="Mật khẩu hiện tại" type="password" autoComplete="current-password" value={oldPassword} onChange={(event) => setOldPassword(event.target.value)} disabled={saving} />
        <TextInput label="Mật khẩu mới" type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} disabled={saving} />
        <TextInput label="Nhập lại mật khẩu mới" type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} disabled={saving} />
      </>}
      {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
      <div className="flex justify-between gap-3">
        <button type="button" onClick={logout} disabled={saving} className="text-primary text-sm">Đăng xuất</button>
        <button type="submit" disabled={saving} className="bg-primary rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{saving ? 'Đang lưu...' : changed ? 'Thử lại' : 'Đổi mật khẩu'}</button>
      </div>
    </form>
  </main>;
}
