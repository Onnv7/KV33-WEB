import { useId, useState } from 'react';
import {
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { Role, roleLabels } from '@/shared/constants/enum.constant';
import { useToast } from '@/shared/toast/use-toast';
import { FieldTitleForm } from '@/shared/ui/field-title-form';
import { choiceClass } from '@/shared/ui/form-classes';
import { LeaveGuardModal } from '@/shared/ui/leave-guard-modal';
import { Modal } from '@/shared/ui/modal';
import { MultiSelect } from '@/shared/ui/multi-select';
import TextInput from '@/shared/ui/text-input';
import { notifyApi } from '../notify.api';
import { commandTags } from '../notify.constants';
import { validateCommandName } from '../notify-domain';
import type {
  CommandInput,
  NotifyCommand,
  NotifyLink,
} from '../types/notify.types';
import { useNotifyAction } from '../use-notify-action';
import {
  MessagePreview,
  NotifyError,
  TaggedTextarea,
} from './notify-form-controls';
import { useConfigurationDraft } from './configuration-leave-guard';

const roles = Object.values(Role).map((role) => ({
  value: role,
  label: roleLabels[role],
}));

export function CommandModal({
  command,
  links,
  onClose,
  onSaved,
}: {
  command?: NotifyCommand;
  links: NotifyLink[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const id = useId();
  const [initial] = useState<CommandInput>(() =>
    command
      ? {
          name: command.name,
          description: command.description,
          roles: command.roles,
          reply: command.reply,
          enabled: command.enabled,
        }
      : { name: '', description: '', roles: [], reply: '', enabled: true },
  );
  const [draft, setDraft] = useState(initial);
  const [confirmClose, setConfirmClose] = useState(false);
  const action = useNotifyAction();
  const toast = useToast();
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  useConfigurationDraft(dirty, save);

  function update(fields: Partial<CommandInput>) {
    action.setError('');
    setDraft((current) => ({ ...current, ...fields }));
  }

  function requestClose() {
    if (action.busy) return;
    if (dirty) setConfirmClose(true);
    else onClose();
  }

  async function save() {
    const name = draft.name.trim();
    const error = validateCommandName(name);
    if (error || !draft.description.trim() || !draft.reply.trim()) {
      action.setError(error || 'Vui lòng nhập mô tả và nội dung trả lời.');
      return false;
    }
    const success = await action.run(
      () =>
        notifyApi.saveCommand(
          { ...draft, name, description: draft.description.trim() },
          command?.id,
        ),
      'Không lưu được lệnh bot. Vui lòng kiểm tra tên lệnh và thử lại.',
    );
    if (success) {
      toast.success({
        message: command ? 'Đã cập nhật lệnh bot.' : 'Đã thêm lệnh bot.',
      });
      onSaved();
    }
    return success;
  }

  return (
    <>
      <Modal
        open
        onClose={requestClose}
        closeOnEscape={!confirmClose}
        title={command ? 'Chỉnh sửa lệnh bot' : 'Thêm lệnh bot'}
        maxWidth="max-w-2xl"
        fitContent
      >
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput
              id={`${id}-name`}
              label="Tên lệnh"
              required
              maxLength={20}
              placeholder="lich_tuan"
              value={draft.name}
              disabled={action.busy}
              onChange={(event) => update({ name: event.target.value })}
            />
            <TextInput
              id={`${id}-description`}
              label="Mô tả"
              required
              maxLength={255}
              value={draft.description}
              disabled={action.busy}
              onChange={(event) => update({ description: event.target.value })}
            />
          </div>
          <FieldTitleForm
            label="Vai trò được phép sử dụng"
            htmlFor={`${id}-roles`}
          >
            <MultiSelect
              id={`${id}-roles`}
              options={roles}
              value={draft.roles}
              onChange={(value) => update({ roles: value })}
              placeholder="Tất cả vai trò"
              disabled={action.busy}
            />
          </FieldTitleForm>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className={choiceClass}
              checked={draft.enabled}
              disabled={action.busy}
              onChange={(event) => update({ enabled: event.target.checked })}
            />
            Bật lệnh bot
          </label>
          <TaggedTextarea
            label="Nội dung trả lời"
            value={draft.reply}
            tags={commandTags}
            disabled={action.busy}
            onChange={(reply) => update({ reply })}
          />
          <MessagePreview
            links={links}
            text={draft.reply}
            disabled={action.busy}
            onPreview={notifyApi.previewCommand}
          />
          <NotifyError message={action.error} />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className={secondaryButton}
              disabled={action.busy}
              onClick={requestClose}
            >
              Hủy
            </button>
            <button
              type="submit"
              className={primaryButton}
              disabled={action.busy}
            >
              {action.busy ? 'Đang lưu…' : 'Lưu lệnh'}
            </button>
          </div>
        </form>
      </Modal>
      <LeaveGuardModal
        open={confirmClose}
        busy={action.busy}
        error={action.error}
        onStay={() => setConfirmClose(false)}
        onDiscard={onClose}
        onSave={() => void save()}
      />
    </>
  );
}
