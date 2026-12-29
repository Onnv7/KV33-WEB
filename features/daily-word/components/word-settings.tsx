'use client';

import { useState } from 'react';
import { LoadError } from '@/features/daily-report/components/report-controls';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import { useResource } from '@/shared/hooks/use-resource';
import { useLeaveGuard } from '@/shared/hooks/use-leave-guard';
import { useToast } from '@/shared/toast/use-toast';
import { LeaveGuardModal } from '@/shared/ui/leave-guard-modal';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { dailyWordApi } from '../daily-word.api';
import { downloadWord } from '../daily-word-download';
import type {
  Source,
  TemplateSettings,
  TemplateView,
} from '../types/daily-word.types';
import { useWordActions } from '../use-word-actions';
import { TemplateSettingsHeader } from './template-settings-header';
import { WordDesigner } from './word-designer';
import { WordSaveBar } from './word-save-bar';

const confirmations = {
  reset: {
    title: 'Khôi phục mẫu mặc định',
    label: 'Khôi phục',
    message: 'Khôi phục file mẫu và toàn bộ thiết lập mặc định?',
  },
  upload: {
    title: 'Tải mẫu lên',
    label: 'Tải lên',
    message: 'Thiết lập chưa lưu sẽ bị mất khi tải mẫu mới. Tiếp tục?',
  },
  preview: {
    title: 'Lưu thiết lập để xem trước',
    label: 'Lưu và xem trước',
    message:
      'Bản xem trước dùng thiết lập đã lưu. Lưu thiết lập hiện tại và xem trước?',
  },
};

type Confirmation =
  | { kind: 'reset' }
  | { kind: 'upload'; file: File }
  | { kind: 'preview'; date: string };

function settingsOf({
  config,
  autoTime,
  red,
  dropZeroLines,
  outputName,
}: TemplateView): TemplateSettings {
  return { config, autoTime, red, dropZeroLines, outputName };
}

function SettingsEditor({
  initial,
  sources,
}: {
  initial: TemplateView;
  sources: Source[];
}) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(() => settingsOf(initial));
  const [previewDate, setPreviewDate] = useState(todayInVietnam);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [templateVersion, setTemplateVersion] = useState(0);
  const toast = useToast();
  const { busy, error, clearError, run, preview } = useWordActions();
  const dirty = JSON.stringify(draft) !== JSON.stringify(settingsOf(saved));
  const invalidTime = draft.autoTime === '';
  const leaveGuard = useLeaveGuard(dirty);

  function accept(view: TemplateView) {
    setSaved(view);
    setDraft(settingsOf(view));
  }

  async function save() {
    accept(await dailyWordApi.saveTemplate(draft));
  }

  function requestConfirmation(next: Confirmation) {
    clearError();
    setConfirmation(next);
  }

  function upload(file: File) {
    if (!/\.docx$/i.test(file.name) || file.size > 5 * 1024 * 1024) {
      toast.error({ message: 'Chọn file .docx có dung lượng tối đa 5 MB.' });
      return;
    }
    if (dirty) {
      requestConfirmation({ kind: 'upload', file });
      return;
    }
    void run(async () => {
      accept(await dailyWordApi.uploadTemplate(file));
      setTemplateVersion((version) => version + 1);
    }, 'Đã tải mẫu lên.');
  }

  function confirm() {
    if (!confirmation) return;
    void run(
      async () => {
        if (confirmation.kind === 'preview') {
          await save();
          setConfirmation(null);
          await preview(confirmation.date);
        } else {
          const view =
            confirmation.kind === 'reset'
              ? await dailyWordApi.resetTemplate()
              : await dailyWordApi.uploadTemplate(confirmation.file);
          accept(view);
          setTemplateVersion((version) => version + 1);
          setConfirmation(null);
        }
      },
      confirmation.kind === 'reset'
        ? 'Đã khôi phục mẫu mặc định.'
        : confirmation.kind === 'upload'
          ? 'Đã tải mẫu lên.'
          : undefined,
    );
  }

  const prompt = confirmation && confirmations[confirmation.kind];

  return (
    <div className="space-y-3">
      <fieldset disabled={busy} className="min-w-0 space-y-3">
        <TemplateSettingsHeader
          saved={saved}
          draft={draft}
          onChange={setDraft}
          onUpload={upload}
          onDownload={() =>
            void run(async () => {
              downloadWord(
                await dailyWordApi.downloadTemplate(),
                saved.fileName,
              );
            })
          }
          onReset={() => requestConfirmation({ kind: 'reset' })}
        />
        <WordDesigner
          key={templateVersion}
          draft={draft}
          saved={saved}
          sources={sources}
          date={previewDate}
          onDateChange={setPreviewDate}
          onConfigChange={(config) =>
            setDraft((current) => ({ ...current, config }))
          }
        />
      </fieldset>
      <WordSaveBar
        dirty={dirty}
        busy={busy}
        invalidTime={invalidTime}
        date={previewDate}
        error={confirmation || leaveGuard.target ? undefined : error}
        onPreview={() => {
          if (dirty)
            requestConfirmation({ kind: 'preview', date: previewDate });
          else void run(() => preview(previewDate));
        }}
        onSave={() => void run(save, 'Đã lưu thiết lập.')}
      />
      <LeaveGuardModal
        open={Boolean(leaveGuard.target)}
        busy={busy}
        error={leaveGuard.target ? error : undefined}
        canSave={!invalidTime}
        onStay={() => {
          clearError();
          leaveGuard.stay();
        }}
        onDiscard={leaveGuard.leave}
        onSave={() =>
          void run(async () => {
            await save();
            leaveGuard.leave();
          }, 'Đã lưu thiết lập.')
        }
      />
      <ConfirmModal
        open={Boolean(prompt)}
        title={prompt?.title ?? ''}
        confirmLabel={prompt?.label ?? ''}
        loadingLabel="Đang xử lý…"
        isLoading={busy}
        onConfirm={confirm}
        onClose={() => setConfirmation(null)}
      >
        {prompt?.message}
        {error && confirmation && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
      </ConfirmModal>
    </div>
  );
}

export default function WordSettings() {
  const template = useResource(
    'word-settings-template',
    dailyWordApi.getTemplate,
  );
  const sources = useResource('word-settings-sources', dailyWordApi.getSources);

  return (
    <>
      {template.error && (
        <LoadError retry={template.retry}>
          Không tải được mẫu báo cáo Word.
        </LoadError>
      )}
      {sources.error && (
        <LoadError retry={sources.retry}>
          Không tải được nguồn dữ liệu.
        </LoadError>
      )}
      {(template.loading || sources.loading) && (
        <p role="status" className="text-sm">
          Đang tải thiết lập…
        </p>
      )}
      {template.data && sources.data && (
        <SettingsEditor initial={template.data} sources={sources.data} />
      )}
    </>
  );
}
