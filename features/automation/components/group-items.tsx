'use client';

import { useState, type DragEvent } from 'react';
import { Bell, Pencil, Server, type LucideIcon } from 'lucide-react';
import { cardNames, type Draft } from '../automation-graph';
import { cardIcons } from './automation-card';

const dragType = 'application/kv33-automation';

export type ItemRef = { kind: 'job' | 'info'; id: string };

export type GroupItem = ItemRef & { label: string; icon: LucideIcon };

export function groupItems(
  { cards, infoCards }: Draft,
  chainId: string | null,
): GroupItem[] {
  return [
    ...cards
      .filter((card) => card.chainId === chainId)
      .map((card) => ({
        kind: 'job' as const,
        id: card.id,
        label: cardNames[card.type],
        icon: cardIcons[card.type],
      })),
    ...infoCards
      .filter((card) => card.chainId === chainId)
      .map((card) => ({
        kind: 'info' as const,
        id: card.key,
        label: card.label,
        icon: card.kind === 'reminder' ? Bell : Server,
      })),
  ];
}

export function hasItem(event: DragEvent) {
  return event.dataTransfer.types.includes(dragType);
}

export function readItem(event: DragEvent): ItemRef | null {
  const value = event.dataTransfer.getData(dragType);
  const separator = value.indexOf(':');
  const kind = value.slice(0, separator);
  return kind === 'job' || kind === 'info'
    ? { kind, id: value.slice(separator + 1) }
    : null;
}

export function useDropZone(onDrop: (item: ItemRef) => void) {
  const [over, setOver] = useState(false);
  return {
    over,
    handlers: {
      onDragOver: (event: DragEvent) => {
        if (!hasItem(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        setOver(true);
      },
      onDragLeave: (event: DragEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setOver(false);
      },
      onDrop: (event: DragEvent) => {
        setOver(false);
        const item = readItem(event);
        if (!item) return;
        event.preventDefault();
        onDrop(item);
      },
    },
  };
}

export function ItemChip({
  item,
  onClick,
}: {
  item: GroupItem;
  onClick: () => void;
}) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData(dragType, `${item.kind}:${item.id}`);
        event.dataTransfer.effectAllowed = 'move';
      }}
      onClick={onClick}
      className="border-border bg-card hover:border-primary/50 flex max-w-full cursor-grab items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-sm font-medium"
    >
      <Icon size={16} className="text-primary shrink-0" />
      <span className="min-w-0">{item.label}</span>
    </button>
  );
}

export function GroupName({
  name,
  onRename,
}: {
  name: string;
  onRename: (name: string) => void;
}) {
  const [value, setValue] = useState<string | null>(null);
  return value === null ? (
    <div className="flex min-w-0 items-center gap-1">
      <h2 className="truncate text-base font-semibold" title={name}>
        {name || 'Đặt tên nhóm'}
      </h2>
      <button
        type="button"
        aria-label={`Đổi tên nhóm ${name}`}
        className="text-muted-foreground hover:bg-muted hover:text-foreground shrink-0 rounded-lg p-1.5"
        onClick={() => setValue(name)}
      >
        <Pencil size={14} />
      </button>
    </div>
  ) : (
    <input
      aria-label="Tên nhóm"
      autoFocus
      className="border-border bg-card focus:border-primary h-8 min-w-0 rounded-lg border px-2 text-sm font-semibold outline-none"
      maxLength={60}
      value={value}
      onFocus={(event) => event.target.select()}
      onChange={(event) => setValue(event.target.value)}
      onBlur={() => {
        onRename(value);
        setValue(null);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.currentTarget.blur();
        if (event.key === 'Escape') setValue(null);
      }}
    />
  );
}
