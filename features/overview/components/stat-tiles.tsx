import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';

export type StatTile = {
  id: string;
  label: string;
  value: number;
  icon: LucideIcon;
  tone: string;
  href?: string;
  note?: string;
};

const columns: Record<number, string> = {
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
  5: 'md:grid-cols-3 xl:grid-cols-5',
};

function TileContent({ tile }: { tile: StatTile }) {
  const { icon: Icon, label, value, note } = tile;
  return (
    <>
      <span className="flex items-center gap-2 text-sm font-medium">
        <Icon size={18} className="shrink-0" aria-hidden />
        {label}
      </span>
      <span className="mt-1 block text-xl font-bold wrap-anywhere tabular-nums sm:text-2xl">
        {value.toLocaleString('vi-VN')}
      </span>
      {note && <span className="mt-1 block text-xs opacity-80">{note}</span>}
    </>
  );
}

export function StatTiles({ tiles }: { tiles: StatTile[] }) {
  return (
    <div
      className={`grid gap-3 min-[400px]:grid-cols-2 ${columns[tiles.length] ?? ''}`}
    >
      {tiles.map((tile) => {
        const className = `block min-w-0 rounded-xl p-3 text-left ${tile.tone}`;
        return tile.href ? (
          <Link
            key={tile.id}
            href={tile.href}
            className={`${className} hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2`}
          >
            <TileContent tile={tile} />
          </Link>
        ) : (
          <div key={tile.id} className={className}>
            <TileContent tile={tile} />
          </div>
        );
      })}
    </div>
  );
}
