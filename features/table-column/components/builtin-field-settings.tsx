import TextInput from '@/shared/ui/text-input';
import type { FieldDraft, FieldDrafts } from '../builtin-fields';
import type { ManagedTableColumn } from '../types/table-column.types';

export function BuiltinFieldSettings({
  column,
  drafts,
  disabled,
  onChange,
}: {
  column: ManagedTableColumn;
  drafts: FieldDrafts;
  disabled: boolean;
  onChange: (key: string, draft: FieldDraft) => void;
}) {
  if (column.fields.length === 0)
    return (
      <p className="text-muted-foreground text-sm">
        {column.linkedRole
          ? 'Lấy từ bảng Cơ sở'
          : 'Hệ thống dùng cột này để liên kết dữ liệu, chỉ đổi được tên.'}
      </p>
    );

  return column.fields.map((field) => {
    const draft = drafts[field.key];
    return (
      <fieldset
        key={field.key}
        className="border-border space-y-2 rounded-lg border p-3"
      >
        {column.fields.length > 1 && (
          <legend className="text-foreground px-1 text-sm font-medium">
            {field.label}
          </legend>
        )}
        {field.editable.includes('required') ? (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.required}
              disabled={disabled}
              onChange={(event) =>
                onChange(field.key, {
                  ...draft,
                  required: event.target.checked,
                })
              }
              className="border-border text-primary focus-visible:outline-primary h-4 w-4 rounded"
            />
            <span>Bắt buộc</span>
          </label>
        ) : (
          field.required && (
            <p className="text-muted-foreground text-sm">Luôn bắt buộc</p>
          )
        )}
        {field.unique && (
          <p className="text-muted-foreground text-sm">Không được trùng</p>
        )}
        {field.editable.includes('maxLength') && (
          <TextInput
            id={`column-max-length-${field.key}`}
            variant="compact"
            label="Độ dài tối đa"
            inputMode="numeric"
            disabled={disabled}
            value={draft.maxLength}
            onChange={(event) =>
              onChange(field.key, { ...draft, maxLength: event.target.value })
            }
          />
        )}
      </fieldset>
    );
  });
}
