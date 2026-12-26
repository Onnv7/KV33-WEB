'use client';

import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Modal } from '@/shared/ui/modal';
import { RowAction } from '@/shared/ui/row-action';
import TextInput from '@/shared/ui/text-input';
import { columnTypeGroups, columnTypeInfo, isChoice } from '../column-types';
import type {
  ColumnChange,
  ColumnDraft,
  ColumnType,
  ManagedTableColumn,
} from '../types/table-column.types';

const maxOptions = 100;
const maxLabelLength = 100;

const primaryButton =
  'whitespace-nowrap rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white disabled:opacity-50';
const secondaryButton =
  'whitespace-nowrap rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50';

type EditableOption = {
  key: string;
  id?: string;
  label: string;
  hidden: boolean;
};

type ColumnFormModalProps = {
  open: boolean;
  column: ManagedTableColumn | null;
  busy: boolean;
  onClose: () => void;
  onSubmit: (payload: ColumnDraft | ColumnChange) => Promise<void>;
};

export function ColumnFormModal({
  open,
  column,
  busy,
  onClose,
  onSubmit,
}: ColumnFormModalProps) {
  if (!open) return null;

  return (
    <Modal
      open
      fitContent
      title={column ? 'Sửa cột dữ liệu' : 'Thêm cột dữ liệu'}
      maxWidth="max-w-2xl"
      onClose={onClose}
    >
      <ColumnForm
        key={column?.id ?? 'new'}
        column={column}
        busy={busy}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    </Modal>
  );
}

function ColumnForm({
  column,
  busy,
  onClose,
  onSubmit,
}: {
  column: ManagedTableColumn | null;
  busy: boolean;
  onClose: () => void;
  onSubmit: (payload: ColumnDraft | ColumnChange) => Promise<void>;
}) {
  const builtin = Boolean(column?.builtin);
  const hasUsage = (column?.usageCount ?? 0) > 0;
  const usedOptionIds = new Set(column?.usedOptionIds ?? []);

  const [label, setLabel] = useState(column?.label ?? '');
  const [type, setType] = useState<ColumnType | null>(column?.type ?? null);
  const [required, setRequired] = useState(column?.required ?? false);
  const [options, setOptions] = useState<EditableOption[]>(() => {
    if (column && column.options.length > 0) {
      return column.options.map((option) => ({
        key: option.id,
        id: option.id,
        label: option.label,
        hidden: option.hidden,
      }));
    }
    return [{ key: 'option-0', label: '', hidden: false }];
  });
  const [nextOptionKey, setNextOptionKey] = useState(1);
  const [error, setError] = useState('');

  function addOption() {
    if (options.length >= maxOptions) return;
    setOptions((current) => [
      ...current,
      { key: `option-${nextOptionKey}`, label: '', hidden: false },
    ]);
    setNextOptionKey((current) => current + 1);
    setError('');
  }

  function updateOptionLabel(key: string, value: string) {
    setOptions((current) =>
      current.map((option) =>
        option.key === key ? { ...option, label: value } : option,
      ),
    );
    setError('');
  }

  function toggleOptionHidden(key: string) {
    setOptions((current) =>
      current.map((option) =>
        option.key === key ? { ...option, hidden: !option.hidden } : option,
      ),
    );
    setError('');
  }

  function removeOption(key: string) {
    setOptions((current) => current.filter((option) => option.key !== key));
    setError('');
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const trimmedLabel = label.trim();
    if (!trimmedLabel) {
      setError('Vui lòng nhập tên cột.');
      return;
    }
    if (trimmedLabel.length > maxLabelLength) {
      setError(`Tên cột tối đa ${maxLabelLength} ký tự.`);
      return;
    }

    if (builtin) {
      void onSubmit({ label: trimmedLabel });
      return;
    }
    if (!type) {
      setError('Vui lòng chọn kiểu dữ liệu.');
      return;
    }

    const preparedOptions = isChoice(type)
      ? options.map((option) => ({
          ...(option.id ? { id: option.id } : {}),
          label: option.label.trim(),
          hidden: option.hidden,
        }))
      : [];

    if (isChoice(type)) {
      if (preparedOptions.length > maxOptions) {
        setError(`Tối đa ${maxOptions} lựa chọn.`);
        return;
      }
      if (preparedOptions.some((option) => !option.label)) {
        setError('Tên lựa chọn không được để trống.');
        return;
      }
      const seen = new Set<string>();
      for (const option of preparedOptions) {
        const normalized = option.label.toLocaleLowerCase('vi');
        if (seen.has(normalized)) {
          setError('Các lựa chọn không được trùng tên.');
          return;
        }
        seen.add(normalized);
      }
      if (!preparedOptions.some((option) => !option.hidden)) {
        setError('Cần ít nhất một lựa chọn đang hiện.');
        return;
      }
    }

    void onSubmit({
      label: trimmedLabel,
      type,
      required: required && type !== 'BOOLEAN',
      options: preparedOptions,
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <TextInput
        id="column-label"
        variant="compact"
        label="Tên cột"
        required
        autoFocus
        maxLength={maxLabelLength}
        disabled={busy}
        value={label}
        onChange={(event) => {
          setLabel(event.target.value);
          setError('');
        }}
      />

      {!builtin && (
        <>
          <fieldset className="space-y-1.5">
            <legend className="text-foreground mb-1.5 text-sm font-medium">
              Kiểu dữ liệu <span className="text-red-500">*</span>
            </legend>
            {columnTypeGroups.map((group) => (
              <div key={group.label} className="space-y-1">
                <p className="text-muted-foreground text-xs font-medium">
                  {group.label}
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {group.types.map((option) => {
                    const {
                      label: name,
                      hint,
                      icon: Icon,
                    } = columnTypeInfo[option];
                    return (
                      <label
                        key={option}
                        className="border-border has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:outline-primary flex cursor-pointer items-center gap-2.5 rounded-lg border px-2.5 py-1.5 has-focus-visible:outline-2 has-disabled:cursor-not-allowed has-disabled:opacity-60"
                      >
                        <input
                          type="radio"
                          name="column-type"
                          className="sr-only"
                          disabled={busy || hasUsage}
                          checked={type === option}
                          onChange={() => {
                            setType(option);
                            setError('');
                          }}
                        />
                        <Icon size={18} className="shrink-0" aria-hidden />
                        <span className="min-w-0">
                          <span className="block text-sm font-medium">
                            {name}
                          </span>
                          <span className="text-muted-foreground block text-xs">
                            {hint}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
            {hasUsage && (
              <p className="text-muted-foreground text-xs">
                Đã có dữ liệu nên không đổi được kiểu
              </p>
            )}
          </fieldset>

          {type !== 'BOOLEAN' && (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={required}
                disabled={busy}
                onChange={(event) => setRequired(event.target.checked)}
                className="border-border text-primary focus-visible:outline-primary h-4 w-4 rounded"
              />
              <span>Bắt buộc nhập</span>
            </label>
          )}

          {isChoice(type) && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-foreground text-sm font-medium">
                  Lựa chọn
                </span>
                <button
                  type="button"
                  disabled={busy || options.length >= maxOptions}
                  onClick={addOption}
                  className="text-primary hover:bg-primary/10 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium disabled:opacity-50"
                >
                  <Plus size={14} aria-hidden />
                  Thêm lựa chọn
                </button>
              </div>
              <div className="space-y-2">
                {options.map((option, index) => {
                  const inUse = Boolean(
                    option.id && usedOptionIds.has(option.id),
                  );
                  return (
                    <div key={option.key} className="flex items-center gap-2">
                      <input
                        type="text"
                        aria-label={`Lựa chọn ${index + 1}`}
                        disabled={busy}
                        value={option.label}
                        placeholder={`Lựa chọn ${index + 1}`}
                        onChange={(event) =>
                          updateOptionLabel(option.key, event.target.value)
                        }
                        className="border-border bg-card text-foreground focus-visible:outline-primary h-9 min-w-0 flex-1 rounded-lg border px-3 text-sm focus-visible:outline-2 disabled:opacity-60"
                      />
                      <RowAction
                        icon={option.hidden ? Eye : EyeOff}
                        label={
                          option.hidden
                            ? `Hiện lựa chọn ${index + 1}`
                            : `Ẩn lựa chọn ${index + 1}`
                        }
                        hint={option.hidden ? 'Hiện' : 'Ẩn'}
                        tone="warning"
                        disabled={busy}
                        onClick={() => toggleOptionHidden(option.key)}
                      />
                      <RowAction
                        icon={Trash2}
                        label={`Xóa lựa chọn ${index + 1}`}
                        hint={
                          inUse
                            ? 'Lựa chọn đang có dữ liệu, chỉ ẩn được'
                            : 'Xóa'
                        }
                        tone="danger"
                        disabled={busy || inUse}
                        onClick={() => removeOption(option.key)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          className={secondaryButton}
          disabled={busy}
          onClick={onClose}
        >
          Hủy
        </button>
        <button type="submit" className={primaryButton} disabled={busy}>
          {busy ? 'Đang lưu…' : 'Lưu'}
        </button>
      </div>
    </form>
  );
}
