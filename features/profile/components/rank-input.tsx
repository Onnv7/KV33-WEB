import TextInput from '@/shared/ui/text-input';
import { RANK_MAX_LENGTH, RANK_SUGGESTIONS } from '../ranks';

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
  return (
    <div>
      <TextInput
        id={id}
        variant="compact"
        label="Cấp bậc"
        list={`${id}-options`}
        maxLength={RANK_MAX_LENGTH}
        required
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      />
      <datalist id={`${id}-options`}>
        {RANK_SUGGESTIONS.map((rank) => (
          <option key={rank} value={rank} />
        ))}
      </datalist>
    </div>
  );
}
