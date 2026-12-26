import { facilityStatusOptions } from '@/shared/constants/enum.constant';
import type { ReportFields } from '../types/report.types';

export type ReportDraft = Omit<
  ReportFields,
  'facilityStatus' | 'customValues' | 'penalty'
> & { facilityStatus: string };

const selectClass =
  'border-border bg-background mt-1.5 block h-10 w-full rounded-lg border px-3 font-normal';

export function ReportFormFields({
  fields,
  update,
  inAppendix7,
  showInsurance,
}: {
  fields: ReportDraft;
  update: <K extends keyof ReportDraft>(key: K, value: ReportDraft[K]) => void;
  inAppendix7: boolean;
  showInsurance: boolean;
}) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="font-medium">
          Trạng thái cơ sở
          <select
            className={selectClass}
            required
            value={fields.facilityStatus}
            onChange={(event) => update('facilityStatus', event.target.value)}
          >
            <option value="" disabled>
              Chọn trạng thái cơ sở
            </option>
            {facilityStatusOptions.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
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
