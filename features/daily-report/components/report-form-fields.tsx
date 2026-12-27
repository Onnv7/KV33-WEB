import type { ColumnOption } from '@/features/table-column/types/table-column.types';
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

const selectClass =
  'border-border bg-background mt-1.5 block h-10 w-full rounded-lg border px-3 font-normal';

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
  return (
    <>
      {status && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="font-medium">
            {status.label}
            <select
              className={selectClass}
              required={status.required}
              value={status.value}
              onChange={(event) => status.onChange(event.target.value)}
            >
              <option value="" disabled={status.required}>
                {status.required ? 'Chọn trạng thái cơ sở' : 'Không chọn'}
              </option>
              {status.options.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {showInsurance && (
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={fields.insuranceRequired}
              onChange={(event) =>
                update('insuranceRequired', event.target.checked)
              }
            />
            Thuộc diện mua bảo hiểm
            {inAppendix7 && (
              <span className="text-muted-foreground text-xs">
                Tự tích theo Phụ lục VII
              </span>
            )}
          </label>
        </div>
      )}
      <label className="block font-medium">
        Ghi chú
        <textarea
          maxLength={1000}
          rows={3}
          value={fields.note}
          onChange={(event) => update('note', event.target.value)}
          className="border-border bg-background mt-1.5 block w-full rounded-lg border p-2 font-normal"
        />
      </label>
    </>
  );
}
