'use client';
import { useDirtyClose } from '@/shared/hooks/use-dirty-close';

import { useState, type FormEvent } from 'react';
import { Modal } from '@/shared/ui/modal';
import TextInput from '@/shared/ui/text-input';
import type { ColumnGroup } from '../types/table-column.types';

export function ColumnGroupNameModal({
  group,
  busy,
  onClose,
  onSubmit,
}: {
  group: ColumnGroup | null;
  busy: boolean;
  onClose: () => void;
  onSubmit: (name: string) => void;
}) {
  const [name, setName] = useState(group?.name ?? '');
  const [error, setError] = useState('');
  const guard = useDirtyClose(name !== (group?.name ?? ''), onClose);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Vui lòng nhập tên nhóm.');
      return;
    }
    onSubmit(trimmed);
  }

  return (
    <>
      <Modal
        open
        fitContent
        title={group ? 'Đổi tên nhóm' : 'Thêm nhóm'}
        maxWidth="max-w-md"
        onClose={guard.close}
      >
        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <TextInput
            id="column-group-name"
            variant="compact"
            label="Tên nhóm"
            required
            autoFocus
            maxLength={100}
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
              className="border-border hover:bg-muted rounded-lg border px-3 py-2 text-sm font-medium disabled:opacity-50"
              disabled={busy}
              onClick={guard.close}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="bg-primary rounded-lg px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
              disabled={busy}
            >
              {busy ? 'Đang lưu…' : 'Lưu'}
            </button>
          </div>
        </form>
      </Modal>
      {guard.confirmation}
    </>
  );
}
