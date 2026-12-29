export function facilityIndustryFilter(
  options: { value: string }[],
  fields: string[],
  industries: string[],
) {
  const selectedIds = new Set(industries);
  const available = options.map(({ value }) => value);
  const selected = available.filter((id) => selectedIds.has(id));
  return {
    selected,
    ids: selected.length || !fields.length ? selected : available,
  };
}
