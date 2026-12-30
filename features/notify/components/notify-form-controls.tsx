import { useId, useRef, useState, type RefObject } from 'react';
import { primaryButton } from '@/features/daily-report/components/report-controls';
import DropList from '@/shared/ui/drop-list';
import { FieldTitleForm } from '@/shared/ui/field-title-form';
import { textareaClass } from '@/shared/ui/form-classes';
import { notifyTextLimit } from '../notify.constants';
import { insertTag } from '../notify-domain';
import type { NotifyLink, NotifyTag } from '../types/notify.types';
import { useNotifyAction } from '../use-notify-action';

export function NotifyError({ message }: { message: string }) {
  return message ? (
    <p role="alert" className="text-destructive text-sm">
      {message}
    </p>
  ) : null;
}

export function AccountPicker({
  links,
  value,
  onChange,
  disabled,
  label = 'Tài khoản',
  defaultOption,
}: {
  links: NotifyLink[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  label?: string;
  defaultOption?: string;
}) {
  const id = useId();
  return (
    <FieldTitleForm label={label} htmlFor={id}>
      <DropList
        id={id}
        value={value}
        onChange={onChange}
        options={[
          ...(defaultOption ? [{ value: '', label: defaultOption }] : []),
          ...links.map(({ accountId, accountName, username }) => ({
            value: accountId,
            label: `${accountName} (${username})`,
          })),
        ]}
        disabled={disabled || links.length === 0}
        placeholder={
          defaultOption ??
          (links.length ? 'Chọn tài khoản…' : 'Chưa có tài khoản liên kết')
        }
      />
    </FieldTitleForm>
  );
}

export function TaggedTextarea({
  label,
  value,
  tags,
  disabled,
  onChange,
  inputRef,
  rows = 5,
}: {
  label: string;
  value: string;
  tags: NotifyTag[];
  disabled?: boolean;
  onChange: (value: string) => void;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
  rows?: number;
}) {
  const id = useId();
  const ownRef = useRef<HTMLTextAreaElement>(null);
  const input = inputRef ?? ownRef;

  function addTag(tag: string) {
    const textarea = input.current;
    if (!textarea) return;
    const { text, caret } = insertTag(
      value,
      textarea.selectionStart,
      textarea.selectionEnd,
      tag,
    );
    if (text.length > notifyTextLimit) return;
    onChange(text);
    textarea.focus();
    requestAnimationFrame(() => textarea.setSelectionRange(caret, caret));
  }

  return (
    <div className="space-y-2">
      <FieldTitleForm label={label} htmlFor={id}>
        <textarea
          id={id}
          ref={input}
          className={textareaClass()}
          rows={rows}
          maxLength={notifyTextLimit}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        />
      </FieldTitleForm>
      <div className="flex flex-wrap gap-1.5">
        {tags.map(({ tag, label }) => (
          <button
            key={tag}
            type="button"
            title={label}
            className="border-border bg-background text-primary hover:bg-muted rounded-md border px-2 py-1 font-mono text-xs disabled:opacity-50"
            disabled={disabled}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => addTag(tag)}
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}

export function MessagePreview({
  links,
  text,
  disabled,
  onPreview,
  signature = '',
}: {
  links: NotifyLink[];
  text: string;
  disabled?: boolean;
  signature?: string;
  onPreview: (text: string, accountId?: string) => Promise<{ text: string }>;
}) {
  const [accountId, setAccountId] = useState('');
  const [result, setResult] = useState<{
    request: string;
    preview: string;
  }>();
  const action = useNotifyAction();
  const account = links.some((link) => link.accountId === accountId)
    ? accountId
    : '';
  const request = JSON.stringify([text, account, signature]);
  const preview = result?.request === request ? result.preview : undefined;

  async function previewMessage() {
    setResult(undefined);
    await action.run(async () => {
      const response = await onPreview(text, account || undefined);
      setResult({ request, preview: response.text });
    }, 'Không thể xem trước tin nhắn. Vui lòng thử lại.');
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-2">
        <div className="w-full sm:w-64">
          <AccountPicker
            links={links}
            value={account}
            onChange={setAccountId}
            label="Tài khoản xem trước"
            defaultOption="Tài khoản của tôi"
            disabled={action.busy || disabled}
          />
        </div>
        <button
          type="button"
          className={primaryButton}
          disabled={action.busy || disabled || !text.trim()}
          onClick={() => void previewMessage()}
        >
          {action.busy ? 'Đang xem trước…' : 'Xem trước'}
        </button>
      </div>
      <NotifyError message={action.error} />
      {preview !== undefined && (
        <div
          role="status"
          className="border-border bg-muted/40 rounded-lg border p-3 text-sm wrap-break-word whitespace-pre-wrap"
        >
          {preview || 'Tin nhắn trống.'}
        </div>
      )}
    </div>
  );
}
