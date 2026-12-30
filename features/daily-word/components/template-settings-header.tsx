import { useRef } from 'react';
import {
  filterPanel,
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { choiceClass } from '@/shared/ui/form-classes';
import { ScheduleHint } from '@/shared/ui/schedule-hint';
import type { TemplateSettings, TemplateView } from '../types/daily-word.types';
import { WordInput } from './word-fields';

const uploadFormat = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  dateStyle: 'short',
  timeStyle: 'short',
});

const previousFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
  day: '2-digit',
  month: '2-digit',
  hourCycle: 'h23',
});

export function previousTime(value: string | null) {
  if (!value) return '';
  const parts = Object.fromEntries(
    previousFormat
      .formatToParts(new Date(value))
      .map((part) => [part.type, part.value]),
  );
  return `${parts.hour}:${parts.minute} ${parts.day}/${parts.month}`;
}

export function TemplateSettingsHeader({
  saved,
  draft,
  onChange,
  onUpload,
  onDownload,
  onReset,
  onRestore,
}: {
  saved: TemplateView;
  draft: TemplateSettings;
  onChange: (draft: TemplateSettings) => void;
  onUpload: (file: File) => void;
  onDownload: () => void;
  onReset: () => void;
  onRestore: () => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);

  return (
    <section className={filterPanel} aria-label="Thiết lập mẫu">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="min-w-0 text-sm"
          title="Dùng {{ten}} cho chỗ điền, [BANG:ten] cho bảng."
        >
          <p className="text-foreground font-semibold wrap-anywhere">
            {saved.fileName}
          </p>
          <p className="text-muted-foreground text-xs">
            {uploadFormat.format(new Date(saved.uploadedAt))}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInput}
            type="file"
            accept=".docx"
            hidden
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = '';
              if (file) onUpload(file);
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
            onClick={onDownload}
          >
            Tải mẫu đang dùng
          </button>
          {saved.hasPrevious && (
            <button
              type="button"
              className={secondaryButton}
              onClick={onRestore}
            >
              Khôi phục bản trước
              {saved.previousUploadedAt &&
                ` (${previousTime(saved.previousUploadedAt)})`}
            </button>
          )}
          <button type="button" className={secondaryButton} onClick={onReset}>
            Khôi phục mặc định
          </button>
        </div>
      </div>
      <div className="border-border flex flex-wrap items-end gap-x-4 gap-y-2 border-t pt-3">
        <div
          className="w-full min-w-0 flex-1 sm:w-auto sm:min-w-48"
          title="Có thể dùng {dd}, {MM}, {yyyy}."
        >
          <WordInput
            label="Tên file"
            value={draft.outputName}
            onChange={(outputName) => onChange({ ...draft, outputName })}
          />
        </div>
        <label className="flex h-10 items-center gap-2 text-sm">
          <input
            type="checkbox"
            className={choiceClass}
            checked={draft.red}
            onChange={(event) =>
              onChange({ ...draft, red: event.currentTarget.checked })
            }
          />
          Tô đỏ phần được điền
        </label>
        <label className="flex h-10 items-center gap-2 text-sm">
          <input
            type="checkbox"
            className={choiceClass}
            checked={draft.dropZeroLines}
            onChange={(event) =>
              onChange({ ...draft, dropZeroLines: event.currentTarget.checked })
            }
          />
          Bỏ dòng bằng 0
        </label>
      </div>
      <ScheduleHint />
    </section>
  );
}
