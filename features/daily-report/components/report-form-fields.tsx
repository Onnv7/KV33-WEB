import { facilityStatusOptions } from '@/shared/constants/enum.constant';
import TextInput from '@/shared/ui/text-input';
import {
  coordinatingAgencyLabels,
  type ReportFields,
} from '../types/report.types';

export type ReportDraft = Omit<
  ReportFields,
  'facilityStatus' | 'coordinatingAgency' | 'guidelineCount'
> & {
  facilityStatus: string;
  coordinatingAgency: string;
  guidelineCount: string;
};

const selectClass =
  'border-border bg-background mt-1.5 block h-10 w-full rounded-lg border px-3 font-normal';

export function ReportFormFields({
  fields,
  update,
  min,
  max,
}: {
  fields: ReportDraft;
  update: <K extends keyof ReportDraft>(key: K, value: ReportDraft[K]) => void;
  min: string;
  max: string;
}) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextInput
          id="report-inspected-on"
          variant="compact"
          type="date"
          label="Ngày kiểm tra"
          required
          min={min}
          max={max}
          value={fields.inspectedOn}
          onChange={(event) => update('inspectedOn', event.target.value)}
        />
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
        </label>
        {fields.insuranceRequired && (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={fields.hasInsurance}
              onChange={(event) => update('hasInsurance', event.target.checked)}
            />
            Đã mua bảo hiểm
          </label>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="font-medium">
          Cơ quan phối hợp
          <select
            className={selectClass}
            value={fields.coordinatingAgency}
            onChange={(event) =>
              update('coordinatingAgency', event.target.value)
            }
          >
            <option value="">Không có</option>
            {Object.entries(coordinatingAgencyLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <TextInput
          id="report-guidelines"
          variant="compact"
          type="number"
          label="Số hướng dẫn"
          min={0}
          step={1}
          required
          value={fields.guidelineCount}
          onChange={(event) => update('guidelineCount', event.target.value)}
        />
      </div>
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
