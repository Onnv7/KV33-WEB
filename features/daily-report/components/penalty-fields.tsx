import TextInput from '@/shared/ui/text-input';
import {
  fineText,
  parseFineMillions,
  type PenaltyDraft,
} from '../penalty-values';

export function PenaltyFormFields({
  draft,
  onChange,
}: {
  draft: PenaltyDraft;
  onChange: (draft: PenaltyDraft) => void;
}) {
  const fine = parseFineMillions(draft.fineMillions);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="font-medium sm:col-span-2">
        Số tồn tại, thiếu sót được kiến nghị khắc phục
        <TextInput
          inputMode="numeric"
          value={draft.shortcomingCount}
          onChange={(event) =>
            onChange({ ...draft, shortcomingCount: event.target.value })
          }
        />
      </label>
      <label className="font-medium">
        Số hành vi VPHC (lỗi)
        <TextInput
          inputMode="numeric"
          value={draft.violationCount}
          onChange={(event) =>
            onChange({ ...draft, violationCount: event.target.value })
          }
        />
      </label>
      <label className="font-medium">
        Số tiền phạt (triệu đồng)
        <TextInput
          inputMode="decimal"
          value={draft.fineMillions}
          onChange={(event) =>
            onChange({ ...draft, fineMillions: event.target.value })
          }
        />
        <span
          aria-live="polite"
          className="text-muted-foreground mt-1 block font-normal tabular-nums"
        >
          {Number.isNaN(fine) ? 'Ví dụ: 12,5' : `= ${fineText(fine)}`}
        </span>
      </label>
    </div>
  );
}
