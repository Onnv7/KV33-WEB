export function initialFilterValues(options: string[], selected: string[]) {
  if (!selected.length) return options;
  const included = new Set(selected);
  return options.filter((value) => included.has(value));
}

export function updateFilterValues(
  selected: string[],
  values: string[],
  checked: boolean,
) {
  const next = new Set(selected);
  values.forEach((value) => (checked ? next.add(value) : next.delete(value)));
  return Array.from(next);
}

export function appliedFilterValues(options: string[], selected: string[]) {
  const included = new Set(selected);
  const values = options.filter((value) => included.has(value));
  return values.length === options.length ? [] : values;
}
