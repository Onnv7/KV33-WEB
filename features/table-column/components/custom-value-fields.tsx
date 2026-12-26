import { useId } from 'react';
import { MultiSelect } from '@/shared/ui/multi-select';
import { Badge } from '@/shared/ui/badge';
import TextInput from '@/shared/ui/text-input';
import { optionTone } from './custom-value';
import { editableColumns, type CustomDraft } from '../custom-values';
import type { ColumnType, TableColumn } from '../types/table-column.types';

const CONTROL_CLASS =
  'border-border bg-card mt-1 block h-10 w-full rounded-lg border px-3 text-sm font-normal outline-none focus:border-primary focus:ring-primary/10 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50';

const pickerTypes = {
  DATE: 'date',
  TIME: 'time',
  DATETIME: 'datetime-local',
} as const;

const inputModes: Partial<
  Record<ColumnType, 'numeric' | 'decimal' | 'tel' | 'email' | 'url'>
> = {
  INTEGER: 'numeric',
  NUMBER: 'decimal',
  MONEY: 'numeric',
  PERCENT: 'decimal',
  PHONE: 'tel',
  EMAIL: 'email',
  URL: 'url',
};

const placeholders: Partial<Record<ColumnType, string>> = {
  MONEY: 'Đồng, ví dụ 2.000.000',
  PERCENT: '0 đến 100',
  URL: 'https://',
};

function FieldLabel({ column }: { column: TableColumn }) {
  return (
    <>
      {column.label}
      {column.required && <span className="ml-1 text-red-500">*</span>}
    </>
  );
}

export function CustomValueFields({
  columns,
  draft,
  onChange,
  disabled,
}: {
  columns: TableColumn[];
  draft: CustomDraft;
  onChange: (draft: CustomDraft) => void;
  disabled?: boolean;
}) {
  const name = useId();
  const visibleColumns = editableColumns(columns);
  if (visibleColumns.length === 0) return null;

  const updateField = (columnId: string, value: string | string[]) => {
    onChange({ ...draft, [columnId]: value });
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {visibleColumns.map((column) => {
        const raw = draft[column.id];
        const textValue = typeof raw === 'string' ? raw : '';

        if (column.type === 'LONG_TEXT') {
          return (
            <label key={column.id} className="font-medium sm:col-span-2">
              <FieldLabel column={column} />
              <textarea
                rows={3}
                maxLength={column.rules?.maxLength ?? 2000}
                disabled={disabled}
                value={textValue}
                onChange={(event) => updateField(column.id, event.target.value)}
                className="border-border bg-card mt-1 block w-full rounded-lg border px-3 py-2 font-normal outline-none disabled:cursor-not-allowed disabled:opacity-50"
              />
            </label>
          );
        }

        if (
          column.type === 'DATE' ||
          column.type === 'TIME' ||
          column.type === 'DATETIME'
        ) {
          return (
            <label key={column.id} className="font-medium">
              <FieldLabel column={column} />
              <input
                type={pickerTypes[column.type]}
                disabled={disabled}
                value={textValue}
                onChange={(event) => updateField(column.id, event.target.value)}
                className={CONTROL_CLASS}
              />
            </label>
          );
        }

        if (column.type === 'BOOLEAN') {
          return (
            <label
              key={column.id}
              className="flex items-center gap-2 self-center font-medium"
            >
              <input
                type="checkbox"
                disabled={disabled}
                checked={raw === 'true'}
                onChange={(event) =>
                  updateField(column.id, event.target.checked ? 'true' : '')
                }
                className="accent-primary h-4 w-4"
              />
              {column.label}
            </label>
          );
        }

        if (column.type === 'ENUM') {
          const options = column.options.filter(
            (option) => !option.hidden || option.id === textValue,
          );
          return (
            <fieldset key={column.id} className="font-medium sm:col-span-2">
              <legend className="mb-1">
                <FieldLabel column={column} />
              </legend>
              <div className="flex flex-wrap gap-x-4 gap-y-2 font-normal">
                {!column.required && (
                  <label className="flex items-center gap-1.5 text-sm">
                    <input
                      type="radio"
                      name={name + column.id}
                      disabled={disabled}
                      checked={!textValue}
                      onChange={() => updateField(column.id, '')}
                      className="accent-primary h-4 w-4"
                    />
                    Chưa chọn
                  </label>
                )}
                {options.map((option) => (
                  <label key={option.id} className="flex items-center gap-1.5">
                    <input
                      type="radio"
                      name={name + column.id}
                      disabled={disabled}
                      checked={option.id === textValue}
                      onChange={() => updateField(column.id, option.id)}
                      className="accent-primary h-4 w-4"
                    />
                    <Badge tone={optionTone(column, option.id)}>
                      {option.label}
                    </Badge>
                  </label>
                ))}
              </div>
            </fieldset>
          );
        }

        if (column.type === 'SELECT') {
          const options = column.options.filter(
            (option) => !option.hidden || option.id === textValue,
          );
          return (
            <label key={column.id} className="font-medium">
              <FieldLabel column={column} />
              <select
                disabled={disabled}
                value={textValue}
                onChange={(event) => updateField(column.id, event.target.value)}
                className={CONTROL_CLASS}
              >
                <option value="">Chưa chọn</option>
                {options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          );
        }

        if (column.type === 'MULTI_DROPLIST') {
          const selected = Array.isArray(raw) ? raw : [];
          return (
            <div key={column.id} className="font-medium">
              <span className="mb-1 block">
                <FieldLabel column={column} />
              </span>
              <MultiSelect
                inlinePopup
                aria-label={column.label}
                placeholder="Chưa chọn"
                value={selected}
                onChange={(next) => {
                  if (!disabled) updateField(column.id, next);
                }}
                options={column.options
                  .filter(({ id, hidden }) => !hidden || selected.includes(id))
                  .map(({ id, label }) => ({ value: id, label }))}
              />
            </div>
          );
        }

        if (column.type === 'MULTI_SELECT') {
          const selected = Array.isArray(raw) ? raw : [];
          const options = column.options.filter(
            (option) => !option.hidden || selected.includes(option.id),
          );
          const toggleOption = (optionId: string) => {
            const next = selected.includes(optionId)
              ? selected.filter((id) => id !== optionId)
              : [...selected, optionId];
            updateField(column.id, next);
          };
          return (
            <fieldset key={column.id} className="font-medium sm:col-span-2">
              <legend className="mb-1">
                <FieldLabel column={column} />
              </legend>
              <div className="flex flex-wrap gap-3 font-normal">
                {options.map((option) => (
                  <label
                    key={option.id}
                    className="inline-flex items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      disabled={disabled}
                      checked={selected.includes(option.id)}
                      onChange={() => toggleOption(option.id)}
                      className="accent-primary h-4 w-4"
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </fieldset>
          );
        }

        return (
          <label key={column.id} className="font-medium">
            <FieldLabel column={column} />
            <TextInput
              maxLength={
                column.rules?.maxLength ?? (column.type === 'URL' ? 2000 : 255)
              }
              inputMode={inputModes[column.type ?? 'TEXT']}
              placeholder={placeholders[column.type ?? 'TEXT']}
              disabled={disabled}
              value={textValue}
              onChange={(event) => updateField(column.id, event.target.value)}
            />
          </label>
        );
      })}
    </div>
  );
}
