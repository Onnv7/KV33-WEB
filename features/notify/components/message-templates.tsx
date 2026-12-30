import { useState } from 'react';
import {
  LoadError,
  filterPanel,
  primaryButton,
} from '@/features/daily-report/components/report-controls';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import { notifyApi } from '../notify.api';
import { templateLabels } from '../notify.constants';
import type {
  NotifyLink,
  NotifyTemplate,
  TemplateKind,
} from '../types/notify.types';
import { useNotifyAction } from '../use-notify-action';
import { useConfigurationDraft } from './configuration-leave-guard';
import {
  MessagePreview,
  NotifyError,
  TaggedTextarea,
} from './notify-form-controls';
import { SegmentedTabs } from './segmented-tabs';

function TemplateEditor({
  template,
  links,
}: {
  template: NotifyTemplate;
  links: NotifyLink[];
}) {
  const { kind, tags } = template;
  const [saved, setSaved] = useState(template.text);
  const [text, setText] = useState(saved);
  const action = useNotifyAction();
  const toast = useToast();
  const dirty = text !== saved;
  useConfigurationDraft(dirty, save);

  async function save() {
    if (!text.trim()) {
      action.setError('Vui lòng nhập nội dung mẫu tin nhắn.');
      return false;
    }
    const success = await action.run(async () => {
      const normalized = text.trim();
      await notifyApi.saveTemplate(kind, normalized);
      setText(normalized);
      setSaved(normalized);
    }, 'Không lưu được mẫu tin nhắn. Vui lòng thử lại.');
    if (success) {
      toast.success({ message: 'Đã lưu mẫu tin nhắn.' });
    }
    return success;
  }

  return (
    <div className="space-y-3">
      <TaggedTextarea
        label={templateLabels[kind]}
        value={text}
        tags={tags}
        disabled={action.busy}
        onChange={setText}
      />
      <MessagePreview
        links={links}
        text={text}
        disabled={action.busy}
        onPreview={(draft, accountId) =>
          notifyApi.previewTemplate(kind, draft, accountId)
        }
      />
      <NotifyError message={action.error} />
      <div className="flex justify-end">
        <button
          type="button"
          className={primaryButton}
          disabled={action.busy || !dirty || !text.trim()}
          onClick={() => void save()}
        >
          {action.busy ? 'Đang lưu…' : 'Lưu mẫu'}
        </button>
      </div>
    </div>
  );
}

export function MessageTemplates({ links }: { links: NotifyLink[] }) {
  const templates = useResource('zalo-templates', notifyApi.getTemplates);
  const [kind, setKind] = useState<TemplateKind>('schedule');
  return (
    <div className={filterPanel}>
      <SectionTitleForm title="Mẫu tin nhắn">
        {templates.error && (
          <LoadError retry={templates.retry}>
            Không tải được mẫu tin nhắn.
          </LoadError>
        )}
        {templates.loading && (
          <p role="status" className="text-sm">
            Đang tải mẫu tin nhắn…
          </p>
        )}
        {templates.data && (
          <SegmentedTabs
            id="zalo-templates"
            label="Loại mẫu nhắc"
            tabs={templates.data.map(({ kind }) => ({
              value: kind,
              label: templateLabels[kind],
            }))}
            value={kind}
            onChange={setKind}
          />
        )}
        {templates.data?.map((template) => (
          <div
            key={template.kind}
            id={`zalo-templates-panel-${template.kind}`}
            role="tabpanel"
            aria-labelledby={`zalo-templates-tab-${template.kind}`}
            hidden={template.kind !== kind}
          >
            <TemplateEditor template={template} links={links} />
          </div>
        ))}
      </SectionTitleForm>
    </div>
  );
}
