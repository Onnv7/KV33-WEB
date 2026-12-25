import { facilityStatusOptions } from '@/shared/constants/enum.constant';
import TextInput from '@/shared/ui/text-input';
import { useResource } from '@/shared/hooks/use-resource';
import { MultiSelect } from '@/shared/ui/multi-select';
import { reportService } from '../report.service';
import type { ReportAgency, ReportFields } from '../types/report.types';
import { LoadError } from './report-controls';

export type ReportDraft = Omit<
  ReportFields,
  'facilityStatus' | 'guidelineCount'
> & {
  facilityStatus: string;
  guidelineCount: string;
};

const selectClass =
  'border-border bg-background mt-1.5 block h-10 w-full rounded-lg border px-3 font-normal';

export function ReportFormFields({
  fields,
  update,
  min,
  showInspectionDate,
  inAppendix7,
  savedAgencies,
  max,
}: {
  fields: ReportDraft;
  update: <K extends keyof ReportDraft>(key: K, value: ReportDraft[K]) => void;
  min: string;
  showInspectionDate: boolean;
  inAppendix7: boolean;
  savedAgencies?: ReportAgency[];
  max: string;
}) {
  const agencies = useResource('report-agencies', reportService.agencies);
  const options = new Map(savedAgencies?.map(({ id, name }) => [id, name]));
  for (const { id, name } of agencies.data ?? []) options.set(id, name);

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        {showInspectionDate && (
          <TextInput
            id="report-inspected-on"
            variant="compact"
            type="date"
            label="Ngày kiểm tra thực tế"
            required
            min={min}
            max={max}
            value={fields.inspectedOn}
            onChange={(event) => update('inspectedOn', event.target.value)}
          />
        )}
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
          {inAppendix7 && (
            <span className="text-muted-foreground text-xs">
              Tự tích theo Phụ lục VII
            </span>
          )}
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
        <div className="min-w-0 space-y-1.5 sm:col-span-2">
          <p className="font-medium">Cơ quan phối hợp</p>
          {agencies.loading && (
            <p role="status" className="text-muted-foreground">
              Đang tải cơ quan phối hợp…
            </p>
          )}
          {agencies.error && (
            <LoadError retry={agencies.retry}>
              Không tải được cơ quan phối hợp.
            </LoadError>
          )}
          <MultiSelect
            aria-label="Cơ quan phối hợp"
            inlinePopup
            placeholder="Chọn cơ quan phối hợp"
            options={Array.from(options, ([value, label]) => ({
              value,
              label,
            }))}
            value={fields.coordinatingAgencyIds}
            onChange={(ids) => update('coordinatingAgencyIds', ids)}
          />
        </div>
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
