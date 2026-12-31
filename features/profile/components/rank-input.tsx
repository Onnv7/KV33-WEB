import { inputClass } from '@/shared/ui/form-classes';
import { RANK_SUGGESTIONS } from '../ranks';

export function RankInput({
  id,
  value,
  disabled,
  onChange,
}: {
  id: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const options =
    value && !RANK_SUGGESTIONS.includes(value)
      ? [value, ...RANK_SUGGESTIONS]
      : RANK_SUGGESTIONS;
  return (
    <div>
      <label
        htmlFor={id}
        className="text-foreground mb-1.5 block text-sm font-medium"
      >
        Cấp bậc
        <span className="ml-1 text-red-500">*</span>
      </label>
      <select
        id={id}
        required
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass()}
      >
        <option value="" disabled>
          Chọn cấp bậc
        </option>
        {options.map((rank) => (
          <option key={rank} value={rank}>
            {rank}
          </option>
        ))}
      </select>
    </div>
  );
}
