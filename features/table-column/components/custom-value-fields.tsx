import { useId } from 'react';
import { Badge } from '@/shared/ui/badge';
import DropList from '@/shared/ui/drop-list';
import {
  FieldGroupTitleForm,
  FieldTitleForm,
} from '@/shared/ui/field-title-form';
import {
  choiceClass,
  inputClass,
  textareaClass,
} from '@/shared/ui/form-classes';
import { MultiSelect } from '@/shared/ui/multi-select';
import { NumberInput } from './number-input';
import { isNumeric } from '../column-types';
import { optionTone } from './custom-value';
import { LocationInput } from './location-input';
import { editableColumns, type CustomDraft } from '../custom-values';
import type { ColumnType, TableColumn } from '../types/table-column.types';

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
  LOCATION: '10.7769, 106.7009 hoặc link Google Maps',
};

function lowerFirst(label: string) {
  const second = label.charAt(1);
  return second !== second.toLocaleLowerCase('vi')
    ? label
    : label.charAt(0).toLocaleLowerCase('vi') + label.slice(1);
}

const choiceLabelClass = 'flex items-center gap-2 text-sm';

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
  const onlyCheckboxes = visibleColumns.every(({ type }) => type === 'BOOLEAN');

  const updateField = (columnId: string, value: string | string[]) => {
    onChange({ ...draft, [columnId]: value });
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {visibleColumns.map((column) => {
        const raw = draft[column.id];
        const textValue = typeof raw === 'string' ? raw : '';
        const controlId = `${name}-${column.id}`;
        const titled = {
          label: column.label,
          required: column.required,
          htmlFor: controlId,
        };

        if (column.type === 'LONG_TEXT') {
          return (
            <div key={column.id} className="md:col-span-2">
              <FieldTitleForm {...titled}>
                <textarea
                  id={controlId}
                  rows={3}
                  maxLength={column.rules?.maxLength ?? 2000}
                  placeholder={`Nhập ${lowerFirst(column.label)}`}
                  disabled={disabled}
                  value={textValue}
                  onChange={(event) =>
                    updateField(column.id, event.target.value)
                  }
                  className={textareaClass()}
                />
              </FieldTitleForm>
            </div>
          );
        }

        if (
          column.type === 'DATE' ||
          column.type === 'TIME' ||
          column.type === 'DATETIME'
        ) {
          return (
            <FieldTitleForm key={column.id} {...titled}>
              <input
                id={controlId}
                type={pickerTypes[column.type]}
                disabled={disabled}
                value={textValue}
                onChange={(event) => updateField(column.id, event.target.value)}
                className={inputClass()}
              />
            </FieldTitleForm>
          );
        }

        if (column.type === 'BOOLEAN') {
          return (
            <label
              key={column.id}
              className={`text-foreground flex items-center gap-2 text-sm font-medium ${onlyCheckboxes ? '' : 'min-h-10 self-end'}`}
            >
              <input
                type="checkbox"
                disabled={disabled}
                checked={raw === 'true'}
                onChange={(event) =>
                  updateField(column.id, event.target.checked ? 'true' : '')
                }
                className={choiceClass}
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
            <div key={column.id} className="md:col-span-2">
              <FieldGroupTitleForm
                label={column.label}
                required={column.required}
              >
                <div className="flex min-h-10 flex-wrap items-center gap-x-4 gap-y-2">
                  {!column.required && (
                    <label className={choiceLabelClass}>
                      <input
                        type="radio"
                        name={controlId}
                        disabled={disabled}
                        checked={!textValue}
                        onChange={() => updateField(column.id, '')}
                        className={choiceClass}
                      />
                      Chưa chọn
                    </label>
                  )}
                  {options.map((option) => (
                    <label key={option.id} className={choiceLabelClass}>
                      <input
                        type="radio"
                        name={controlId}
                        disabled={disabled}
                        checked={option.id === textValue}
                        onChange={() => updateField(column.id, option.id)}
                        className={choiceClass}
                      />
                      <Badge tone={optionTone(column, option.id)}>
                        {option.label}
                      </Badge>
                    </label>
                  ))}
                </div>
              </FieldGroupTitleForm>
            </div>
          );
        }

        if (column.type === 'SELECT') {
          const options = column.options
            .filter((option) => !option.hidden || option.id === textValue)
            .map(({ id, label }) => ({ value: id, label }));
          return (
            <FieldTitleForm key={column.id} {...titled}>
              <DropList
                id={controlId}
                disabled={disabled}
                value={textValue}
                placeholder={`Chọn ${lowerFirst(column.label)}`}
                options={
                  column.required
                    ? options
                    : [{ value: '', label: 'Chưa chọn' }, ...options]
                }
                onChange={(value) => updateField(column.id, value)}
              />
            </FieldTitleForm>
          );
        }

        if (column.type === 'MULTI_DROPLIST') {
          const selected = Array.isArray(raw) ? raw : [];
          return (
            <FieldTitleForm key={column.id} {...titled}>
              <MultiSelect
                id={controlId}
                disabled={disabled}
                aria-label={column.label}
                placeholder="Chưa chọn"
                value={selected}
                onChange={(next) => updateField(column.id, next)}
                options={column.options
                  .filter(({ id, hidden }) => !hidden || selected.includes(id))
                  .map(({ id, label }) => ({ value: id, label }))}
              />
            </FieldTitleForm>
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
            <div key={column.id} className="md:col-span-2">
              <FieldGroupTitleForm
                label={column.label}
                required={column.required}
              >
                <div className="flex min-h-10 flex-wrap items-center gap-x-4 gap-y-2">
                  {options.map((option) => (
                    <label key={option.id} className={choiceLabelClass}>
                      <input
                        type="checkbox"
                        disabled={disabled}
                        checked={selected.includes(option.id)}
                        onChange={() => toggleOption(option.id)}
                        className={choiceClass}
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
              </FieldGroupTitleForm>
            </div>
          );
        }

        if (column.type === 'LOCATION') {
          return (
            <FieldTitleForm key={column.id} {...titled}>
              <LocationInput
                id={controlId}
                disabled={disabled}
                value={textValue}
                placeholder={placeholders.LOCATION}
                onChange={(next) => updateField(column.id, next)}
              />
            </FieldTitleForm>
          );
        }

        if (isNumeric(column.type))
          return (
            <FieldTitleForm key={column.id} {...titled}>
              <NumberInput
                id={controlId}
                decimal={column.type === 'NUMBER' || column.type === 'PERCENT'}
                placeholder={
                  placeholders[column.type ?? 'TEXT'] ??
                  `Nhập ${lowerFirst(column.label)}`
                }
                disabled={disabled}
                value={textValue}
                onValueChange={(next) => updateField(column.id, next)}
                className={inputClass()}
              />
            </FieldTitleForm>
          );

        return (
          <FieldTitleForm key={column.id} {...titled}>
            <input
              id={controlId}
              maxLength={
                column.rules?.maxLength ?? (column.type === 'URL' ? 2000 : 255)
              }
              inputMode={inputModes[column.type ?? 'TEXT']}
              placeholder={
                placeholders[column.type ?? 'TEXT'] ??
                `Nhập ${lowerFirst(column.label)}`
              }
              disabled={disabled}
              value={textValue}
              onChange={(event) => updateField(column.id, event.target.value)}
              className={inputClass()}
            />
          </FieldTitleForm>
        );
      })}
    </div>
  );
}
