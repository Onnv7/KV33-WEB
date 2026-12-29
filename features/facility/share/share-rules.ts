export const presets = [
  { id: 'hour', label: '1 giờ', minutes: 60 },
  { id: 'day', label: '1 ngày', minutes: 1440 },
  { id: 'week', label: '7 ngày', minutes: 10080 },
  { id: 'month', label: '30 ngày', minutes: 43200 },
  { id: 'custom', label: 'Tùy chỉnh', minutes: null },
  { id: 'forever', label: 'Vĩnh viễn', minutes: null },
] as const;

const units = { hour: 60, day: 1440 };

export type ShareDuration = {
  preset: (typeof presets)[number]['id'];
  amount: string;
  unit: keyof typeof units;
};

export const defaultShareDuration: ShareDuration = {
  preset: 'hour',
  amount: '1',
  unit: 'hour',
};

export function shareDurationMinutes({ preset, amount, unit }: ShareDuration) {
  if (preset === 'forever') return null;
  if (preset !== 'custom') {
    return presets.find(({ id }) => id === preset)?.minutes ?? undefined;
  }
  const minutes = Number(amount) * units[unit];
  return Number.isInteger(Number(amount)) && minutes > 0 && minutes <= 525600
    ? minutes
    : undefined;
}

export function sharePath(token: string) {
  return `/public/facility-share/${encodeURIComponent(token)}`;
}
