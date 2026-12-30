import type {
  RandomSettings,
  RandomSettingsBody,
} from './figures-random.types';

export type ColumnDraft = { enabled: boolean; min: string; max: string };

export type RandomDraft = {
  autoTime: string;
  weekdays: number[];
  columns: Record<string, ColumnDraft>;
};

const text = (value: number | null) => (value === null ? '' : String(value));

const numberOrNull = (value: string) =>
  value.trim() === '' ? null : Number(value);

export function randomDraft(settings: RandomSettings): RandomDraft {
  return {
    autoTime: settings.autoTime?.slice(0, 5) ?? '',
    weekdays: [...settings.weekdays].sort(),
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
    autoTime: draft.autoTime || null,
    weekdays: draft.weekdays,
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
