import { useId, useRef } from 'react';
import { secondaryButton } from '@/features/daily-report/components/report-controls';
import { Badge } from '@/shared/ui/badge';
import DropList from '@/shared/ui/drop-list';
import { FieldTitleForm } from '@/shared/ui/field-title-form';
import { textareaClass } from '@/shared/ui/form-classes';
import TextInput from '@/shared/ui/text-input';
import type { SourceField } from '../types/daily-word.types';

type ValueProps<T> = { label: string; value: T; onChange: (value: T) => void };

export function WordSelect<T extends string>({
  label,
  value,
  onChange,
  options,
  search = false,
  disabled,
}: ValueProps<T> & {
  options: { label: string; value: T }[];
  search?: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <FieldTitleForm label={label} htmlFor={id}>
      <DropList
        id={id}
        value={value}
        onChange={(next) => {
          const option = options.find((option) => option.value === next);
          if (option) onChange(option.value);
        }}
        options={options}
        showSearch={search}
        disabled={disabled}
      />
    </FieldTitleForm>
  );
}

export function WordInput({
  label,
  value,
  onChange,
  type = 'text',
  disabled,
  helperText,
}: ValueProps<string> & {
  type?: 'text' | 'time' | 'date';
  disabled?: boolean;
  helperText?: string;
}) {
  return (
    <TextInput
      id={useId()}
      label={label}
      variant="compact"
      type={type}
      value={value}
      disabled={disabled}
      helperText={helperText}
      onChange={(event) => onChange(event.currentTarget.value)}
    />
  );
}

export function WordTextarea({
  label,
  value,
  onChange,
  fields,
  rowNumber,
}: ValueProps<string> & { fields?: SourceField[]; rowNumber?: boolean }) {
  const id = useId();
  const input = useRef<HTMLTextAreaElement>(null);
  const tokens = [
    ...(rowNumber ? [{ id: 'row-number', label: 'STT' }] : []),
    ...(fields ?? []),
  ];

  function insert(token: string) {
    const textarea = input.current;
    if (!textarea) return;
    const { selectionStart, selectionEnd } = textarea;
    onChange(
      value.slice(0, selectionStart) + token + value.slice(selectionEnd),
    );
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(
        selectionStart + token.length,
        selectionStart + token.length,
      );
    });
  }

  return (
    <FieldTitleForm label={label} htmlFor={id}>
      <textarea
        id={id}
        ref={input}
        rows={3}
        className={textareaClass()}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
      {fields && (
        <>
          <div className="flex flex-wrap gap-1">
            {tokens.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                className="hover:bg-muted rounded-full"
                onClick={() => insert(`{${label}}`)}
              >
                <Badge>{`{${label}}`}</Badge>
              </button>
            ))}
          </div>
          <p className="text-muted-foreground text-xs">
            Đoạn trong [ ... ] sẽ bị bỏ nếu có trường rỗng, mang giá trị Không
            hoặc bằng 0.
          </p>
        </>
      )}
    </FieldTitleForm>
  );
}

export function OrderedFields({
  fields,
  value,
  onChange,
}: {
  fields: SourceField[];
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const available = fields.filter((field) => !value.includes(field.id));
  return (
    <div className="space-y-2">
      <WordSelect
        label="Sắp xếp theo"
        value=""
        options={available.map(({ id, label }) => ({ value: id, label }))}
        onChange={(id) => onChange([...value, id])}
        disabled={!available.length}
        search
      />
      {value.length > 0 && (
        <ol className="flex flex-wrap items-center gap-2">
          {value.map((id, index) => {
            const label = fields.find((field) => field.id === id)?.label ?? id;
            return (
              <li key={id}>
                <button
                  type="button"
                  className={secondaryButton}
                  aria-label={`Bỏ sắp xếp theo ${label}`}
                  onClick={() => onChange(value.filter((item) => item !== id))}
                >
                  {index + 1}. {label} <span aria-hidden>×</span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
