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
import { changeDraft, type TextDrafts } from '../word-text-drafts';
import { useWordActions } from '../use-word-actions';
import {
  previousTime,
  TemplateSettingsHeader,
} from './template-settings-header';
import { WordDesigner } from './word-designer';
import { WordSaveBar } from './word-save-bar';
import { WordTextSaveBar } from './word-text-save-bar';

const confirmations = {
  reset: {
    title: 'Khôi phục mẫu mặc định',
    label: 'Khôi phục',
    message: 'Khôi phục file mẫu và toàn bộ thiết lập mặc định?',
  },
  upload: {
    title: 'Tải mẫu lên',
    label: 'Tải lên',
    message:
      'Thiết lập và chữ sửa chưa lưu sẽ bị mất khi tải mẫu mới. Tiếp tục?',
  },
  restore: {
    title: 'Khôi phục bản trước',
    label: 'Khôi phục',
    message: 'Đổi mẫu đang dùng về bản trước?',
  },
  text: {
    title: 'Lưu chữ đã sửa',
    label: 'Lưu',
    message: 'Thiết lập chưa lưu sẽ được lưu cùng với chữ đã sửa. Tiếp tục?',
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
  | { kind: 'restore' }
  | { kind: 'text' }
  | { kind: 'upload'; file: File }
  | { kind: 'preview'; date: string };

const successMessages = {
  reset: 'Đã khôi phục mẫu mặc định.',
  upload: 'Đã tải mẫu lên.',
  restore: 'Đã khôi phục bản trước.',
  text: 'Đã lưu chữ đã sửa.',
};

function settingsOf({
  config,
  red,
  dropZeroLines,
  outputName,
}: TemplateView): TemplateSettings {
  return { config, red, dropZeroLines, outputName };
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
  const [textDrafts, setTextDrafts] = useState<TextDrafts | null>(null);
  const toast = useToast();
  const { busy, error, clearError, run, preview } = useWordActions();
  const dirty = JSON.stringify(draft) !== JSON.stringify(settingsOf(saved));
  const textEdits = Object.values(textDrafts ?? {});
  const textDirty = textEdits.length > 0;
  const leaveGuard = useLeaveGuard(dirty || textDirty);

  function accept(view: TemplateView) {
    setSaved(view);
    setDraft(settingsOf(view));
  }

  async function save() {
    accept(await dailyWordApi.saveTemplate(draft));
  }

  async function saveText() {
    if (dirty) await save();
    accept(await dailyWordApi.editText(textEdits));
    setTextDrafts(null);
  }

  function replaceTemplate(view: TemplateView) {
    accept(view);
    setTextDrafts(null);
    setTemplateVersion((version) => version + 1);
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
    if (dirty || textDirty) {
      requestConfirmation({ kind: 'upload', file });
      return;
    }
    void run(async () => {
      replaceTemplate(await dailyWordApi.uploadTemplate(file));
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
          return;
        }
        if (confirmation.kind === 'text') await saveText();
        else
          replaceTemplate(
            confirmation.kind === 'reset'
              ? await dailyWordApi.resetTemplate()
              : confirmation.kind === 'restore'
                ? await dailyWordApi.restore()
                : await dailyWordApi.uploadTemplate(confirmation.file),
          );
        setConfirmation(null);
      },
      confirmation.kind === 'preview'
        ? undefined
        : successMessages[confirmation.kind],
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
          onRestore={() => requestConfirmation({ kind: 'restore' })}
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
          textDrafts={textDrafts}
          onToggleTextEdit={() => {
            clearError();
            setTextDrafts((current) => (current ? null : {}));
          }}
          onTextChange={(edit) =>
            setTextDrafts((current) => current && changeDraft(current, edit))
          }
        />
      </fieldset>
      {textDrafts ? (
        <WordTextSaveBar
          count={textEdits.length}
          busy={busy}
          error={confirmation || leaveGuard.target ? undefined : error}
          onSave={() => {
            if (dirty) requestConfirmation({ kind: 'text' });
            else void run(saveText, successMessages.text);
          }}
          onCancel={() => {
            clearError();
            setTextDrafts(null);
          }}
        />
      ) : (
        <WordSaveBar
          dirty={dirty}
          busy={busy}
          date={previewDate}
          error={confirmation || leaveGuard.target ? undefined : error}
          onPreview={() => {
            if (dirty)
              requestConfirmation({ kind: 'preview', date: previewDate });
            else void run(() => preview(previewDate));
          }}
          onSave={() => void run(save, 'Đã lưu thiết lập.')}
        />
      )}
      <LeaveGuardModal
        open={Boolean(leaveGuard.target)}
        busy={busy}
        error={leaveGuard.target ? error : undefined}
        onStay={() => {
          clearError();
          leaveGuard.stay();
        }}
        onDiscard={leaveGuard.leave}
        onSave={() =>
          void run(
            async () => {
              await (textDirty ? saveText() : save());
              leaveGuard.leave();
            },
            textDirty ? successMessages.text : 'Đã lưu thiết lập.',
          )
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
        {confirmation?.kind === 'restore' && (
          <>
            {saved.previousUploadedAt &&
              ` Bản trước lúc ${previousTime(saved.previousUploadedAt)}.`}
            {(dirty || textDirty) && ' Thay đổi chưa lưu sẽ bị mất.'}
          </>
        )}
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
