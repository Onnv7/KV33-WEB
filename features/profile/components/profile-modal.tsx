'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { useDirtyClose } from '@/shared/hooks/use-dirty-close';
import { authApi } from '@/features/auth/auth.api';
import { ProfileZaloLink } from '@/features/notify/components/profile-zalo-link';
import { profileApi } from '../profile.api';
import { RankInput } from './rank-input';
import type { GetProfileResponse } from '../types/profile-response.types';
import { validateContact, validatePassword } from '../validation';
import { roleLabels, roleTones } from '@/shared/constants/enum.constant';
import { Badge } from '@/shared/ui/badge';
import TextInput from '@/shared/ui/text-input';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import { useToast } from '@/shared/toast/use-toast';
import { Modal } from '@/shared/ui/modal';

export function ProfileModal({ onClose }: { onClose: () => void }) {
  const [unlinkOpen, setUnlinkOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  const guard = useDirtyClose(dirty, onClose);
  return (
    <>
      <Modal
        open
        onClose={guard.close}
        closeOnEscape={!unlinkOpen}
        title="Thông tin cá nhân"
        maxWidth="max-w-2xl"
      >
        <ProfileContent
          unlinkOpen={unlinkOpen}
          onUnlinkChange={setUnlinkOpen}
          onDirtyChange={setDirty}
        />
      </Modal>
      {guard.confirmation}
    </>
  );
}

function ProfileContent({
  unlinkOpen,
  onUnlinkChange,
  onDirtyChange,
}: {
  unlinkOpen: boolean;
  onUnlinkChange: (open: boolean) => void;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const toast = useToast();
  const [profile, setProfile] = useState<GetProfileResponse | null>(null);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [rank, setRank] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [contactError, setContactError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState(false);
  useEffect(() => {
    let active = true;
    profileApi
      .getMe()
      .then((data) => {
        if (!active) return;
        setProfile(data);
        setEmail(data.email ?? '');
        setPhone(data.phoneNumber ?? '');
        setBirthDate(data.birthDate?.slice(0, 10) ?? '');
        setRank(data.rank ?? '');
        setFailed(false);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [revision]);
  const dirty = Boolean(
    profile &&
    (email !== (profile.email ?? '') ||
      phone !== (profile.phoneNumber ?? '') ||
      birthDate !== (profile.birthDate?.slice(0, 10) ?? '') ||
      rank !== (profile.rank ?? '') ||
      oldPassword !== '' ||
      newPassword !== '' ||
      confirmation !== ''),
  );
  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const error = validateContact(trimmedEmail, trimmedPhone);
    if (error) {
      setContactError(error);
      return;
    }
    const trimmedRank = rank.trim();
    if (!trimmedRank) {
      setContactError('Vui lòng nhập cấp bậc.');
      return;
    }
    setContactError('');
    setSaving(true);
    try {
      await profileApi.updateMe({
        email: trimmedEmail || null,
        phoneNumber: trimmedPhone || null,
        birthDate: birthDate || null,
        rank: trimmedRank,
      });
      setProfile((current) =>
        current
          ? {
              ...current,
              email: trimmedEmail || null,
              phoneNumber: trimmedPhone || null,
              birthDate: birthDate || null,
              rank: trimmedRank,
            }
          : current,
      );
      setEmail(trimmedEmail);
      setPhone(trimmedPhone);
      setRank(trimmedRank);
      toast.success({
        title: 'Thông tin cá nhân',
        message: 'Đã cập nhật thông tin cá nhân.',
      });
    } catch {
    } finally {
      setSaving(false);
    }
  };
  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    if (changing) return;
    const error = validatePassword(oldPassword, newPassword, confirmation);
    if (error) {
      setPasswordError(error);
      return;
    }
    setPasswordError('');
    setChanging(true);
    try {
      await authApi.changePassword({ oldPassword, newPassword });
      setOldPassword('');
      setNewPassword('');
      setConfirmation('');
      toast.success({ title: 'Đổi mật khẩu', message: 'Đã đổi mật khẩu.' });
    } catch {
    } finally {
      setChanging(false);
    }
  };
  if (failed && !profile)
    return (
      <div role="alert" className="text-destructive p-4 text-sm">
        Không thể tải thông tin cá nhân.{' '}
        <button
          type="button"
          onClick={() => setRevision((value) => value + 1)}
          className="text-primary underline"
        >
          Thử lại
        </button>
      </div>
    );
  if (!profile) return null;
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="border-border bg-card rounded-xl border p-4">
        <SectionTitleForm title="Thông tin cá nhân">
          <form onSubmit={save} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput
                id="profile-username"
                variant="compact"
                label="Tên đăng nhập"
                value={profile.username}
                disabled
              />
              <TextInput
                id="profile-name"
                variant="compact"
                label="Họ và tên"
                value={`${profile.lastName} ${profile.firstName}`}
                disabled
              />
              <div>
                <p className="text-foreground mb-1.5 text-sm font-medium">
                  Vai trò
                </p>
                {profile.role ? (
                  <Badge tone={roleTones[profile.role]}>
                    {roleLabels[profile.role]}
                  </Badge>
                ) : (
                  '—'
                )}
              </div>
              <RankInput
                id="profile-rank"
                value={rank}
                disabled={saving}
                onChange={setRank}
              />
              <TextInput
                id="profile-email"
                variant="compact"
                label="Email"
                type="email"
                value={email}
                disabled={saving}
                onChange={(event) => setEmail(event.target.value)}
              />
              <TextInput
                id="profile-phone"
                variant="compact"
                label="Số điện thoại"
                value={phone}
                disabled={saving}
                onChange={(event) => setPhone(event.target.value)}
              />
              <TextInput
                id="profile-birth-date"
                variant="compact"
                label="Ngày sinh"
                type="date"
                value={birthDate}
                disabled={saving}
                onChange={(event) => setBirthDate(event.target.value)}
              />
            </div>
            {contactError && (
              <p role="alert" className="text-destructive text-sm">
                {contactError}
              </p>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-white transition disabled:opacity-50"
              >
                {saving ? 'Đang lưu...' : 'Lưu'}
              </button>
            </div>
          </form>
        </SectionTitleForm>
      </div>
      <ProfileZaloLink
        confirmOpen={unlinkOpen}
        onConfirmChange={onUnlinkChange}
      />
      <div className="border-border bg-card rounded-xl border p-4">
        <SectionTitleForm title="Đổi mật khẩu">
          <form onSubmit={changePassword} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput
                id="old-password"
                variant="compact"
                label="Mật khẩu hiện tại"
                type="password"
                autoComplete="current-password"
                required
                value={oldPassword}
                disabled={changing}
                onChange={(event) => setOldPassword(event.target.value)}
              />
              <TextInput
                id="new-password"
                variant="compact"
                label="Mật khẩu mới"
                type="password"
                autoComplete="new-password"
                required
                value={newPassword}
                disabled={changing}
                onChange={(event) => setNewPassword(event.target.value)}
              />
              <TextInput
                id="confirm-password"
                variant="compact"
                label="Nhập lại mật khẩu mới"
                type="password"
                autoComplete="new-password"
                required
                value={confirmation}
                disabled={changing}
                onChange={(event) => setConfirmation(event.target.value)}
              />
            </div>
            {passwordError && (
              <p role="alert" className="text-destructive text-sm">
                {passwordError}
              </p>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={changing}
                className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-white transition disabled:opacity-50"
              >
                {changing ? 'Đang lưu...' : 'Đổi mật khẩu'}
              </button>
            </div>
          </form>
        </SectionTitleForm>
      </div>
    </div>
  );
}
