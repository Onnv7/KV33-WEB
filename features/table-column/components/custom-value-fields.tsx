import TextInput from '@/shared/ui/text-input';
import { editableColumns, type CustomDraft } from '../custom-values';
import type { TableColumn } from '../types/table-column.types';

const CONTROL_CLASS =
  'border-border bg-card mt-1 block h-10 w-full rounded-lg border px-3 text-sm font-normal outline-none focus:border-primary focus:ring-primary/10 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50';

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
                maxLength={2000}
                disabled={disabled}
                value={textValue}
                onChange={(event) => updateField(column.id, event.target.value)}
                className="border-border bg-card mt-1 block w-full rounded-lg border px-3 py-2 font-normal outline-none disabled:cursor-not-allowed disabled:opacity-50"
              />
            </label>
          );
        }

        if (column.type === 'NUMBER') {
          return (
            <label key={column.id} className="font-medium">
              <FieldLabel column={column} />
              <TextInput
                inputMode="decimal"
                disabled={disabled}
                value={textValue}
                onChange={(event) => updateField(column.id, event.target.value)}
              />
            </label>
          );
        }

        if (column.type === 'DATE') {
          return (
            <label key={column.id} className="font-medium">
              <FieldLabel column={column} />
              <input
                type="date"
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
            <label key={column.id} className="font-medium">
              <FieldLabel column={column} />
              <select
                disabled={disabled}
                value={textValue}
                onChange={(event) => updateField(column.id, event.target.value)}
                className={CONTROL_CLASS}
              >
                <option value="">Chưa chọn</option>
                <option value="true">Có</option>
                <option value="false">Không</option>
              </select>
            </label>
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
              maxLength={255}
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
