import type {
  RandomSettings,
  RandomSettingsBody,
} from './figures-random.types';

export type ColumnDraft = { enabled: boolean; min: string; max: string };

export type RandomDraft = {
  columns: Record<string, ColumnDraft>;
};

const text = (value: number | null) => (value === null ? '' : String(value));

const numberOrNull = (value: string) =>
  value.trim() === '' ? null : Number(value);

export function randomDraft(settings: RandomSettings): RandomDraft {
  return {
    columns: Object.fromEntries(
      settings.columns.map(({ columnId, enabled, min, max }) => [
        columnId,
        { enabled, min: text(min), max: text(max) },
      ]),
    ),
  };
}

export function randomSettingsBody(draft: RandomDraft): RandomSettingsBody {
  return {
    columns: Object.entries(draft.columns).map(
      ([columnId, { enabled, min, max }]) => ({
        columnId,
        enabled,
        min: numberOrNull(min),
        max: numberOrNull(max),
      }),
    ),
  };
}
