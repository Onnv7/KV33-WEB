import type {
  ColumnColor,
  ColumnShade,
  TableColumn,
} from './types/table-column.types';

export const columnPalette: Record<
  ColumnShade,
  { label: string; header: string; cell: string; swatch: string }
> = {
  red: {
    label: 'Đỏ',
    header: 'bg-red-100 text-red-900',
    cell: 'bg-red-500/5 group-hover:bg-red-500/10 group-data-[selected=true]:bg-red-500/15',
    swatch: 'bg-red-500',
  },
  orange: {
    label: 'Cam',
    header: 'bg-orange-100 text-orange-900',
    cell: 'bg-orange-500/5 group-hover:bg-orange-500/10 group-data-[selected=true]:bg-orange-500/15',
    swatch: 'bg-orange-500',
  },
  amber: {
    label: 'Vàng',
    header: 'bg-yellow-100 text-yellow-900',
    cell: 'bg-yellow-400/10 group-hover:bg-yellow-400/20 group-data-[selected=true]:bg-yellow-400/30',
    swatch: 'bg-yellow-400',
  },
  green: {
    label: 'Xanh lá',
    header: 'bg-green-100 text-green-900',
    cell: 'bg-green-500/5 group-hover:bg-green-500/10 group-data-[selected=true]:bg-green-500/15',
    swatch: 'bg-green-500',
  },
  teal: {
    label: 'Xanh ngọc',
    header: 'bg-teal-100 text-teal-900',
    cell: 'bg-teal-500/5 group-hover:bg-teal-500/10 group-data-[selected=true]:bg-teal-500/15',
    swatch: 'bg-teal-500',
  },
  blue: {
    label: 'Xanh dương',
    header: 'bg-blue-100 text-blue-900',
    cell: 'bg-blue-500/5 group-hover:bg-blue-500/10 group-data-[selected=true]:bg-blue-500/15',
    swatch: 'bg-blue-500',
  },
  violet: {
    label: 'Tím',
    header: 'bg-violet-100 text-violet-900',
    cell: 'bg-violet-500/5 group-hover:bg-violet-500/10 group-data-[selected=true]:bg-violet-500/15',
    swatch: 'bg-violet-500',
  },
  pink: {
    label: 'Hồng',
    header: 'bg-pink-100 text-pink-900',
    cell: 'bg-pink-500/5 group-hover:bg-pink-500/10 group-data-[selected=true]:bg-pink-500/15',
    swatch: 'bg-pink-500',
  },
};

export const columnShades = Object.keys(columnPalette) as ColumnShade[];

export function colorLabel(color: ColumnColor | null) {
  if (color === null) return 'Tắt màu';
  return color === 'auto' ? 'Tự động' : columnPalette[color].label;
}

const autoOrder: ColumnShade[] = [
  'blue',
  'orange',
  'green',
  'violet',
  'amber',
  'teal',
  'pink',
  'red',
];

export function resolveColumnColors(
  layout: Pick<TableColumn, 'id' | 'groupId' | 'color'>[],
) {
  const shades = new Map<string, ColumnShade>();
  const autoUnits = new Map<string, number[]>();
  layout.forEach(({ id, groupId, color }, index) => {
    if (!color) return;
    if (color !== 'auto') {
      shades.set(id, color);
      return;
    }
    const unit = groupId ? `group:${groupId}` : `column:${id}`;
    autoUnits.set(unit, [...(autoUnits.get(unit) ?? []), index]);
  });

  let next = 0;
  for (const members of autoUnits.values()) {
    const taken = new Set(
      members.flatMap((index) =>
        [layout[index - 1], layout[index + 1]].map(
          (neighbour) => neighbour && shades.get(neighbour.id),
        ),
      ),
    );
    const offset = autoOrder.findIndex(
      (_, step) => !taken.has(autoOrder[(next + step) % autoOrder.length]),
    );
    const position = next + Math.max(offset, 0);
    const shade = autoOrder[position % autoOrder.length];
    members.forEach((index) => shades.set(layout[index].id, shade));
    next = position + 1;
  }
  return shades;
}
