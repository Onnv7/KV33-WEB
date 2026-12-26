import type { ColumnDef } from './data-table.types';

export type PersonalLayout = {
  order: string[];
  hidden: string[];
  base: string[];
};

type LayoutColumn = Pick<ColumnDef<unknown>, 'id' | 'hidden' | 'hideable'>;

const isIds = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((id) => typeof id === 'string');

export function personalLayout(value: unknown): PersonalLayout | null {
  if (!value || typeof value !== 'object') return null;
  const { order, hidden, base } = value as Partial<PersonalLayout>;
  return isIds(order) && isIds(hidden) && isIds(base)
    ? { order, hidden, base }
    : null;
}

export function resolveLayout(
  columns: LayoutColumn[],
  saved: PersonalLayout | null,
) {
  const ids = columns.map(({ id }) => id);
  const known = new Set(saved?.base);
  const hidden = columns
    .filter(
      ({ id, hidden: hiddenByDefault, hideable }) =>
        hideable !== false &&
        (saved && known.has(id) ? saved.hidden.includes(id) : hiddenByDefault),
    )
    .map(({ id }) => id);

  const shared = ids.filter((id) => known.has(id));
  const previous = saved?.base.filter((id) => ids.includes(id)) ?? [];
  if (!saved || shared.join('|') !== previous.join('|'))
    return { order: ids, hidden };

  const order = saved.order.filter((id) => ids.includes(id));
  ids.forEach((id, index) => {
    if (order.includes(id)) return;
    order.splice(index === 0 ? 0 : order.indexOf(ids[index - 1]) + 1, 0, id);
  });
  return { order, hidden };
}
