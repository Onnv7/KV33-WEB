import { inputClass } from '@/shared/ui/form-classes';

import {
  presets,
  shareDurationMinutes,
  type ShareDuration,
} from './share-rules';

export function ShareDurationPicker({
  value,
  disabled,
  onChange,
}: {
  value: ShareDuration;
  disabled: boolean;
  onChange: (value: ShareDuration) => void;
}) {
  const invalid = shareDurationMinutes(value) === undefined;

  return (
    <fieldset disabled={disabled} className="space-y-3">
      <legend className="text-foreground mb-2 text-sm font-semibold">
        Thời hạn của link
      </legend>
      <div className="flex flex-wrap gap-2">
        {presets.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={value.preset === id}
            onClick={() => onChange({ ...value, preset: id })}
            className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
              value.preset === id
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border text-foreground hover:bg-muted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {value.preset === 'custom' && (
        <div>
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              aria-label="Số lượng thời gian"
              aria-invalid={invalid}
              value={value.amount}
              onChange={(event) =>
                onChange({ ...value, amount: event.target.value })
              }
              className={`${inputClass(invalid)} max-w-32`}
            />
            <select
              aria-label="Đơn vị thời gian"
              value={value.unit}
              onChange={(event) =>
                onChange({
                  ...value,
                  unit: event.target.value as ShareDuration['unit'],
                })
              }
              className={`${inputClass()} max-w-32`}
            >
              <option value="hour">giờ</option>
              <option value="day">ngày</option>
            </select>
          </div>
          {invalid && (
            <p className="mt-1 text-xs text-red-600" role="alert">
              Nhập số nguyên từ 1, tối đa 365 ngày.
            </p>
          )}
        </div>
      )}
    </fieldset>
  );
}
