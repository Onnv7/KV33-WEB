import { useId, useState, type FormEvent } from 'react';
import {
  LoadError,
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { FieldTitleForm } from '@/shared/ui/field-title-form';
import { textareaClass } from '@/shared/ui/form-classes';
import { Modal } from '@/shared/ui/modal';
import { notifyApi } from '../notify.api';
import { notifyTextLimit } from '../notify.constants';
import type { NotifyLink } from '../types/notify.types';
import { useNotifyAction } from '../use-notify-action';
import { AccountPicker, NotifyError } from './notify-form-controls';

export function SendTestModal({
  link,
  onClose,
  onSent,
}: {
  link?: NotifyLink;
  onClose: () => void;
  onSent?: () => void;
}) {
  const id = useId();
  const links = useResource(
    link ? null : 'zalo-test-links',
    notifyApi.getLinks,
  );
  const [accountId, setAccountId] = useState(link?.accountId ?? '');
  const [text, setText] = useState('Tin nhắn thử từ bot thông báo Zalo.');
  const action = useNotifyAction();
  const toast = useToast();

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accountId || !text.trim()) return;
    if (
      await action.run(
        () => notifyApi.sendTest(accountId, text.trim()),
        'Không gửi được tin nhắn thử. Vui lòng thử lại.',
      )
    ) {
      toast.success({ message: 'Đã gửi tin nhắn thử.' });
      onSent?.();
      onClose();
    }
  }

  return (
    <Modal
      open
      onClose={() => {
        if (!action.busy) onClose();
      }}
      title="Gửi thử qua Zalo"
      maxWidth="max-w-lg"
      fitContent
    >
      <form onSubmit={send} className="space-y-4">
        {link ? (
          <p className="text-sm">
            Tài khoản:{' '}
            <strong>
              {link.accountName} ({link.username})
            </strong>
          </p>
        ) : links.error ? (
          <LoadError retry={links.retry}>
            Không tải được tài khoản liên kết.
          </LoadError>
        ) : (
          <AccountPicker
            links={links.data ?? []}
            value={accountId}
            onChange={setAccountId}
            disabled={action.busy || links.loading}
          />
        )}
        <FieldTitleForm label="Nội dung tin nhắn" htmlFor={id} required>
          <textarea
            id={id}
            className={textareaClass()}
            rows={4}
            maxLength={notifyTextLimit}
            required
            value={text}
            disabled={action.busy}
            onChange={(event) => setText(event.target.value)}
          />
        </FieldTitleForm>
        <NotifyError message={action.error} />
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className={secondaryButton}
            disabled={action.busy}
            onClick={onClose}
          >
            Hủy
          </button>
          <button
            type="submit"
            className={primaryButton}
            disabled={action.busy || !accountId || !text.trim()}
          >
            {action.busy ? 'Đang gửi…' : 'Gửi thử'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
