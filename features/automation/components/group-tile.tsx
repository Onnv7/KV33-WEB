'use client';

import { Trash2 } from 'lucide-react';
import { secondaryButton } from '@/features/daily-report/components/report-controls';
import { cardNames } from '../automation-graph';
import type {
  AutomationChain,
  AutomationNode,
  AutomationRun,
  NodeType,
  RunStatus,
} from '../automation.types';
import { runStates } from './automation-card';
import {
  GroupName,
  ItemChip,
  useDropZone,
  type GroupItem,
  type ItemRef,
} from './group-items';

const shownItems = 5;

const dotClasses: Record<RunStatus, string> = {
  ok: 'bg-emerald-500',
  error: 'bg-red-500',
  skipped: 'bg-slate-300',
  running: 'bg-sky-500',
};

export function GroupTile({
  chain,
  items,
  cards,
  runs,
  expected,
  onRename,
  onOpen,
  onDelete,
  onMove,
}: {
  chain: AutomationChain;
  items: GroupItem[];
  cards: AutomationNode[];
  runs: AutomationRun[];
  expected: Partial<Record<NodeType, string>>;
  onRename: (name: string) => void;
  onOpen: (itemId?: string) => void;
  onDelete: () => void;
  onMove: (item: ItemRef) => void;
}) {
  const { over, handlers } = useDropZone(onMove);
  const next = cards
    .filter(
      (card) => card.enabled && !runs.some((run) => run.type === card.type),
    )
    .map((card) => expected[card.type])
    .filter(Boolean)
    .sort()[0];
  return (
    <section
      {...handlers}
      aria-label={chain.name}
      className={`bg-card flex min-w-0 flex-col gap-3 rounded-xl border p-4 transition ${
        over
          ? 'border-primary ring-primary bg-primary/5 ring-2'
          : 'border-border'
      }`}
    >
      <GroupName name={chain.name} onRename={onRename} />
      <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <span>{items.length} việc</span>
        <span>Dự kiến tiếp theo: {next ?? '—'}</span>
        <span className="flex items-center gap-1">
          {cards.map((card) => {
            const status = runs.find((run) => run.type === card.type)?.status;
            const label = `${cardNames[card.type]}: ${status ? runStates[status].label : 'Chưa chạy'}`;
            return (
              <span
                key={card.id}
                role="img"
                aria-label={label}
                title={label}
                className={`size-2.5 rounded-full ${status ? dotClasses[status] : 'bg-slate-300'}`}
              />
            );
          })}
        </span>
      </div>
      <div className="flex flex-1 flex-col items-start gap-1.5">
        {items.length === 0 && (
          <p className="text-muted-foreground text-sm">
            Chưa có việc. Kéo việc vào đây.
          </p>
        )}
        {items.slice(0, shownItems).map((item) => (
          <ItemChip key={item.id} item={item} onClick={() => onOpen(item.id)} />
        ))}
        {items.length > shownItems && (
          <p className="text-muted-foreground text-xs">
            +{items.length - shownItems}
          </p>
        )}
      </div>
      <div className="flex justify-between gap-2">
        <button
          type="button"
          className={secondaryButton}
          onClick={() => onOpen()}
        >
          Mở
        </button>
        <button
          type="button"
          className={`${secondaryButton} text-destructive`}
          onClick={onDelete}
        >
          <Trash2 size={16} />
          Xóa nhóm
        </button>
      </div>
    </section>
  );
}
