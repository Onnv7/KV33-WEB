import { useId } from 'react';
import type { ColumnOption } from '@/features/table-column/types/table-column.types';
import DropList from '@/shared/ui/drop-list';
import { FieldTitleForm } from '@/shared/ui/field-title-form';
import { choiceClass, textareaClass } from '@/shared/ui/form-classes';
import type { ReportFields } from '../types/report.types';

export type ReportDraft = Omit<
  ReportFields,
  'facilityStatus' | 'customValues' | 'penalty'
>;

export type ReportStatusField = {
  label: string;
  required: boolean;
  options: ColumnOption[];
  value: string;
  onChange: (value: string) => void;
};

export function ReportFormFields({
  fields,
  update,
  inAppendix7,
  showInsurance,
  status,
}: {
  fields: ReportDraft;
  update: <K extends keyof ReportDraft>(key: K, value: ReportDraft[K]) => void;
  inAppendix7: boolean;
  showInsurance: boolean;
  status?: ReportStatusField;
}) {
  const id = useId();
  const statusOptions =
    status?.options.map(({ id, label }) => ({ value: id, label })) ?? [];

  return (
    <>
      {status && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FieldTitleForm
            label={status.label}
            required={status.required}
            htmlFor={`${id}-status`}
          >
            <DropList
              inlinePopup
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
        </div>
      )}
      {showInsurance && (
        <label className="text-foreground flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={fields.insuranceRequired}
            onChange={(event) =>
              update('insuranceRequired', event.target.checked)
            }
            className={choiceClass}
          />
          Thuộc diện mua bảo hiểm
          {inAppendix7 && (
            <span className="text-muted-foreground text-xs font-normal">
              Tự tích theo Phụ lục VII
            </span>
          )}
        </label>
      )}
      <FieldTitleForm label="Ghi chú" htmlFor={`${id}-note`}>
        <textarea
          id={`${id}-note`}
          maxLength={1000}
          rows={3}
          placeholder="Nhập ghi chú"
          value={fields.note}
          onChange={(event) => update('note', event.target.value)}
          className={textareaClass()}
        />
      </FieldTitleForm>
    </>
  );
}
