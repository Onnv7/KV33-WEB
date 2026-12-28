'use client';

import { useRef, useState } from 'react';
import {
  LoadError,
  filterPanel,
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { todayInVietnam } from '@/features/inspection/schedule-month';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { choiceClass } from '@/shared/ui/form-classes';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import { dailyWordApi } from '../daily-word.api';
import { downloadWord } from '../daily-word-download';
import type {
  Source,
  TemplateSettings,
  TemplateView,
} from '../types/daily-word.types';
import { useWordActions } from '../use-word-actions';
import { PlaceholderEditor } from './placeholder-editor';
import { TableEditor } from './table-editor';
import { WordInput } from './word-fields';

const uploadFormat = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  dateStyle: 'short',
  timeStyle: 'short',
});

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
  const fileInput = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const { busy, error, clearError, run, preview } = useWordActions();
  const dirty = JSON.stringify(draft) !== JSON.stringify(settingsOf(saved));
  const invalidTime = draft.autoTime === '';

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
    void run(
      async () => accept(await dailyWordApi.uploadTemplate(file)),
      'Đã tải mẫu lên.',
    );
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
        <div className={filterPanel}>
          <SectionTitleForm title="File mẫu">
            <p className="text-foreground text-sm">
              {saved.fileName} ·{' '}
              {uploadFormat.format(new Date(saved.uploadedAt))}
            </p>
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInput}
                type="file"
                accept=".docx"
                hidden
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = '';
                  if (file) upload(file);
                }}
              />
              <button
                type="button"
                className={primaryButton}
                onClick={() => fileInput.current?.click()}
              >
                Tải mẫu lên
              </button>
              <button
                type="button"
                className={secondaryButton}
                onClick={() => {
                  void run(async () =>
                    downloadWord(
                      await dailyWordApi.downloadTemplate(),
                      saved.fileName,
                    ),
                  );
                }}
              >
                Tải mẫu đang dùng
              </button>
              <button
                type="button"
                className={secondaryButton}
                onClick={() => requestConfirmation({ kind: 'reset' })}
              >
                Khôi phục mẫu mặc định
              </button>
            </div>
            <p className="text-muted-foreground text-sm">
              Viết {'{{ten}}'} cho chỗ điền. Đặt [BANG:ten] trong một ô của dòng
              tiêu đề bảng. Dùng dòng ngay dưới làm dòng mẫu. Dòng có chữ “Tổng
              cộng” được giữ.
            </p>
          </SectionTitleForm>
        </div>
        <div className={filterPanel}>
          <SectionTitleForm title="Chung">
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <div className="flex items-end gap-3">
                <WordInput
                  label="Giờ tự tạo"
                  type="time"
                  value={draft.autoTime ?? ''}
                  disabled={draft.autoTime === null}
                  onChange={(autoTime) => setDraft({ ...draft, autoTime })}
                />
                <label className="flex h-10 shrink-0 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    role="switch"
                    aria-label="Tự tạo báo cáo"
                    className={choiceClass}
                    checked={draft.autoTime !== null}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        autoTime: event.currentTarget.checked
                          ? (saved.autoTime ?? '')
                          : null,
                      })
                    }
                  />
                  {draft.autoTime === null ? 'Tắt' : 'Bật'}
                </label>
              </div>
              <WordInput
                label="Tên file"
                value={draft.outputName}
                onChange={(outputName) => setDraft({ ...draft, outputName })}
                helperText="Có thể dùng {dd}, {MM}, {yyyy}."
              />
            </div>
            {invalidTime && (
              <p role="alert" className="text-destructive text-sm">
                Chọn giờ tự tạo.
              </p>
            )}
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className={choiceClass}
                  checked={draft.red}
                  onChange={(event) =>
                    setDraft({ ...draft, red: event.currentTarget.checked })
                  }
                />
                Tô đỏ phần được điền
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className={choiceClass}
                  checked={draft.dropZeroLines}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      dropZeroLines: event.currentTarget.checked,
                    })
                  }
                />
                Bỏ dòng có số bằng 0
              </label>
            </div>
          </SectionTitleForm>
        </div>
        <div className={filterPanel}>
          <SectionTitleForm title="Chỗ điền">
            {saved.keys.length === 0 && (
              <p className="text-muted-foreground text-sm">
                File mẫu không có chỗ điền.
              </p>
            )}
            {saved.keys.map((name) => (
              <PlaceholderEditor
                key={name}
                name={name}
                sources={sources}
                value={draft.config.placeholders[name]}
                onChange={(value) =>
                  setDraft({
                    ...draft,
                    config: {
                      ...draft.config,
                      placeholders: {
                        ...draft.config.placeholders,
                        [name]: value,
                      },
                    },
                  })
                }
              />
            ))}
          </SectionTitleForm>
        </div>
        <div className={filterPanel}>
          <SectionTitleForm title="Bảng">
            {saved.tables.length === 0 && (
              <p className="text-muted-foreground text-sm">
                File mẫu không có bảng được đánh dấu.
              </p>
            )}
            {saved.tables.map((name) => (
              <TableEditor
                key={name}
                name={name}
                sources={sources}
                value={draft.config.tables[name]}
                onChange={(value) =>
                  setDraft({
                    ...draft,
                    config: {
                      ...draft.config,
                      tables: { ...draft.config.tables, [name]: value },
                    },
                  })
                }
              />
            ))}
          </SectionTitleForm>
        </div>
      </fieldset>
      <div className={`sticky bottom-0 z-10 ${filterPanel}`}>
        {error && !confirmation && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-end justify-end gap-2">
          <div className="w-44">
            <WordInput
              label="Ngày xem trước"
              type="date"
              value={previewDate}
              onChange={setPreviewDate}
              disabled={busy}
            />
          </div>
          <button
            type="button"
            className={secondaryButton}
            disabled={busy || !previewDate || invalidTime}
            onClick={() => {
              if (dirty)
                requestConfirmation({ kind: 'preview', date: previewDate });
              else void run(() => preview(previewDate));
            }}
          >
            Xem trước
          </button>
          <button
            type="button"
            className={primaryButton}
            disabled={busy || !dirty || invalidTime}
            onClick={() => void run(save, 'Đã lưu thiết lập.')}
          >
            Lưu thiết lập
          </button>
        </div>
      </div>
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
