import { useId, useRef, useState, type DragEvent } from 'react';
import {
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { initialPlaceholder } from '@/features/daily-word/components/placeholder-editor';
import type { PlaceholderSource } from '@/features/daily-word/types/daily-word.types';
import { Role, roleLabels } from '@/shared/constants/enum.constant';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import DropList from '@/shared/ui/drop-list';
import { FieldTitleForm } from '@/shared/ui/field-title-form';
import { choiceClass } from '@/shared/ui/form-classes';
import { LeaveGuardModal } from '@/shared/ui/leave-guard-modal';
import { Modal } from '@/shared/ui/modal';
import { MultiSelect } from '@/shared/ui/multi-select';
import TextInput from '@/shared/ui/text-input';
import { notifyApi } from '../notify.api';
import {
  commandTags,
  notifyTextLimit,
  periodOptions,
} from '../notify.constants';
import {
  insertTag,
  nextBlockKey,
  referencedKeys,
  removeBlock,
  renameBlock,
  validateCommandName,
} from '../notify-domain';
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
import {
  BlockChips,
  BlockPalette,
  BlockPanel,
  type PaletteItem,
} from './command-blocks';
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
          blocks: command.blocks,
          period: command.period,
          mine: command.mine,
        }
      : {
          name: '',
          description: '',
          roles: [],
          reply: '',
          enabled: true,
          blocks: {},
          period: 'today',
          mine: false,
        },
  );
  const [draft, setDraft] = useState(initial);
  const [confirmClose, setConfirmClose] = useState(false);
  const [selected, setSelected] = useState(
    () => Object.keys(initial.blocks)[0] ?? '',
  );
  const replyRef = useRef<HTMLTextAreaElement>(null);
  const dragged = useRef<{ key: string; block: PlaceholderSource }>(null);
  const resource = useResource(
    'zalo-command-sources',
    notifyApi.getCommandSources,
  );
  const sources = resource.data ?? [];
  const action = useNotifyAction();
  const toast = useToast();
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  useConfigurationDraft(dirty, save);

  function update(fields: Partial<CommandInput>) {
    action.setError('');
    setDraft((current) => ({ ...current, ...fields }));
  }

  function createBlock({ kind, prefix }: PaletteItem) {
    const source =
      kind === 'sum'
        ? sources.find(({ fields }) =>
            fields.some(({ type }) => type === 'number' || type === 'money'),
          )
        : undefined;
    return {
      key: nextBlockKey(prefix, [
        ...Object.keys(draft.blocks),
        ...referencedKeys(draft.reply),
      ]),
      block: initialPlaceholder(kind, source ?? sources[0]),
    };
  }

  function updateReply(reply: string) {
    const item = dragged.current;
    if (item && reply.includes(`{${item.key}}`)) {
      dragged.current = null;
      setSelected(item.key);
      update({ reply, blocks: { ...draft.blocks, [item.key]: item.block } });
      return;
    }
    update({ reply });
  }

  function insertBlock(item: PaletteItem) {
    const textarea = replyRef.current;
    if (!textarea) return;
    const { key, block } = createBlock(item);
    const { text, caret } = insertTag(
      draft.reply,
      textarea.selectionStart,
      textarea.selectionEnd,
      `{${key}}`,
    );
    if (text.length > notifyTextLimit) return;
    update({ reply: text, blocks: { ...draft.blocks, [key]: block } });
    setSelected(key);
    textarea.focus();
    requestAnimationFrame(() => textarea.setSelectionRange(caret, caret));
  }

  function dragBlock(item: PaletteItem, event: DragEvent) {
    dragged.current = createBlock(item);
    event.dataTransfer.effectAllowed = 'copy';
    event.dataTransfer.setData('text/plain', `{${dragged.current.key}}`);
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
        maxWidth="max-w-6xl"
      >
        <div className="space-y-4">
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_25rem]">
            <div className="min-w-0 space-y-4">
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
                  onChange={(event) =>
                    update({ description: event.target.value })
                  }
                />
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
                <FieldTitleForm
                  label="Khoảng thời gian số liệu"
                  htmlFor={`${id}-period`}
                >
                  <DropList
                    id={`${id}-period`}
                    value={draft.period}
                    options={periodOptions}
                    disabled={action.busy}
                    onChange={(value) => {
                      const option = periodOptions.find(
                        (item) => item.value === value,
                      );
                      if (option) update({ period: option.value });
                    }}
                  />
                </FieldTitleForm>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className={choiceClass}
                    checked={draft.enabled}
                    disabled={action.busy}
                    onChange={(event) =>
                      update({ enabled: event.target.checked })
                    }
                  />
                  Bật lệnh bot
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className={choiceClass}
                    checked={draft.mine}
                    disabled={action.busy}
                    onChange={(event) => update({ mine: event.target.checked })}
                  />
                  Chỉ số liệu của người hỏi
                </label>
              </div>
              <TaggedTextarea
                label="Nội dung trả lời"
                value={draft.reply}
                tags={commandTags}
                disabled={action.busy}
                inputRef={replyRef}
                rows={10}
                onChange={updateReply}
              />
              <BlockPalette
                disabled={action.busy || !resource.data}
                onInsert={insertBlock}
                onDragStart={dragBlock}
                onDragEnd={() => {
                  dragged.current = null;
                }}
              />
              <BlockChips
                blocks={draft.blocks}
                reply={draft.reply}
                sources={sources}
                selected={selected}
                onSelect={setSelected}
              />
            </div>
            <BlockPanel
              blocks={draft.blocks}
              reply={draft.reply}
              sources={sources}
              loading={resource.loading}
              error={resource.error}
              retry={resource.retry}
              selected={selected}
              disabled={action.busy}
              onChange={(key, block) =>
                update({ blocks: { ...draft.blocks, [key]: block } })
              }
              onRename={(from, to) => {
                update(renameBlock(draft.reply, draft.blocks, from, to));
                setSelected(to);
              }}
              onRemove={(key) => {
                update(removeBlock(draft.reply, draft.blocks, key));
                setSelected('');
              }}
            />
          </div>
          <MessagePreview
            links={links}
            text={draft.reply}
            signature={JSON.stringify([draft.blocks, draft.period, draft.mine])}
            disabled={action.busy}
            onPreview={(reply, accountId) =>
              notifyApi.previewCommand({
                reply,
                accountId,
                blocks: draft.blocks,
                period: draft.period,
                mine: draft.mine,
              })
            }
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
              type="button"
              className={primaryButton}
              disabled={action.busy}
              onClick={() => void save()}
            >
              {action.busy ? 'Đang lưu…' : 'Lưu lệnh'}
            </button>
          </div>
        </div>
      </Modal>
      <LeaveGuardModal
        open={confirmClose}
        busy={action.busy}
        error={action.error}
        onStay={() => setConfirmClose(false)}
        onDiscard={onClose}
        onSave={() => {
          setConfirmClose(false);
          void save();
        }}
      />
    </>
  );
}
