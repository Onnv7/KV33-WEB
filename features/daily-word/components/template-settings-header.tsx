import { useRef } from 'react';
import {
  filterPanel,
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { choiceClass } from '@/shared/ui/form-classes';
import type { TemplateSettings, TemplateView } from '../types/daily-word.types';
import { WordInput } from './word-fields';

const uploadFormat = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  dateStyle: 'short',
  timeStyle: 'short',
});

export function TemplateSettingsHeader({
  saved,
  draft,
  onChange,
  onUpload,
  onDownload,
  onReset,
}: {
  saved: TemplateView;
  draft: TemplateSettings;
  onChange: (draft: TemplateSettings) => void;
  onUpload: (file: File) => void;
  onDownload: () => void;
  onReset: () => void;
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
          <button type="button" className={secondaryButton} onClick={onReset}>
            Khôi phục mặc định
          </button>
        </div>
      </div>
      <div className="border-border flex flex-wrap items-end gap-x-4 gap-y-2 border-t pt-3">
        <div className="flex items-end gap-2">
          <WordInput
            label="Giờ tự tạo"
            type="time"
            value={draft.autoTime ?? ''}
            disabled={draft.autoTime === null}
            onChange={(autoTime) => onChange({ ...draft, autoTime })}
          />
          <label className="flex h-10 shrink-0 items-center gap-2 text-sm">
            <input
              type="checkbox"
              role="switch"
              aria-label="Tự tạo báo cáo"
              className={choiceClass}
              checked={draft.autoTime !== null}
              onChange={(event) =>
                onChange({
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
      {draft.autoTime === '' && (
        <p role="alert" className="text-destructive text-sm">
          Chọn giờ tự tạo.
        </p>
      )}
    </section>
  );
}
