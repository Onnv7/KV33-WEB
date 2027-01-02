import { useId, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { ColumnOption } from '@/features/table-column/types/table-column.types';
import DropList from '@/shared/ui/drop-list';
import { FieldTitleForm } from '@/shared/ui/field-title-form';
import { choiceClass, textareaClass } from '@/shared/ui/form-classes';
import type { ReportFields } from '../types/report.types';

export type ReportDraft = Omit<
  ReportFields,
  'facilityStatus' | 'appendix2' | 'customValues' | 'penalty'
>;

export type ReportChoiceField = {
  label: string;
  required: boolean;
  options: ColumnOption[];
  value: string;
  onChange: (value: string) => void;
  hint?: string;
};

export function FormSection({
  icon: Icon,
  title,
  aside,
  children,
}: {
  icon: LucideIcon;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="border-border bg-card space-y-4 rounded-xl border p-4">
      <header className="flex items-center justify-between gap-2">
        <h3 className="text-foreground flex items-center gap-2 text-sm font-semibold">
          <span className="bg-primary/10 text-primary flex h-7 w-7 items-center justify-center rounded-lg">
            <Icon size={15} aria-hidden />
          </span>
          {title}
        </h3>
        {aside}
      </header>
      {children}
    </section>
  );
}

function GroupPicker({ field, id }: { field: ReportChoiceField; id: string }) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={`${id}-group-label`}
      className="grid grid-cols-2 gap-2"
    >
      {field.options.map((option) => {
        const checked = field.value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() =>
              field.onChange(checked && !field.required ? '' : option.id)
            }
            className={`h-10 rounded-lg border text-sm font-medium transition ${
              checked
                ? 'border-primary bg-primary/5 text-primary ring-primary/20 ring-2'
                : 'border-border bg-background text-muted-foreground hover:bg-muted'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function FacilityFields({
  fields,
  update,
  inAppendix7,
  showInsurance,
  status,
  group,
}: {
  fields: ReportDraft;
  update: <K extends keyof ReportDraft>(key: K, value: ReportDraft[K]) => void;
  inAppendix7: boolean;
  showInsurance: boolean;
  status?: ReportChoiceField;
  group?: ReportChoiceField;
}) {
  const id = useId();
  const statusOptions =
    status?.options.map(({ id, label }) => ({ value: id, label })) ?? [];

  return (
    <>
      {(status || group) && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {status && (
            <FieldTitleForm
              label={status.label}
              required={status.required}
              htmlFor={`${id}-status`}
            >
              <DropList
                id={`${id}-status`}
                value={status.value}
                placeholder="Chọn trạng thái cơ sở"
                options={
                  status.required
                    ? statusOptions
                    : [{ value: '', label: 'Không chọn' }, ...statusOptions]
                }
                onChange={status.onChange}
              />
            </FieldTitleForm>
          )}
          {group && (
            <div className="space-y-1.5">
              <span
                id={`${id}-group-label`}
                className="text-foreground block text-sm font-medium"
              >
                {group.label}
                {group.required && <span className="text-destructive"> *</span>}
              </span>
              <GroupPicker field={group} id={id} />
              {group.hint && (
                <p className="text-muted-foreground text-xs">{group.hint}</p>
              )}
            </div>
          )}
        </div>
      )}
      {showInsurance && (
        <label className="border-border hover:bg-muted/60 flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm">
          <input
            type="checkbox"
            checked={fields.insuranceRequired}
            onChange={(event) =>
              update('insuranceRequired', event.target.checked)
            }
            className={choiceClass}
          />
          <span className="text-foreground font-medium">
            Thuộc diện mua bảo hiểm
          </span>
          {inAppendix7 && (
            <span className="text-muted-foreground ml-auto text-xs">
              Tự tích theo Phụ lục VII
            </span>
          )}
        </label>
      )}
    </>
  );
}

export function NoteField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <FieldTitleForm label="Ghi chú" htmlFor={`${id}-note`}>
      <textarea
        id={`${id}-note`}
        maxLength={1000}
        rows={3}
        placeholder="Nhập ghi chú"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={textareaClass()}
      />
    </FieldTitleForm>
  );
}
