'use client';

import { useState } from 'react';
import { NodeResizer, type Node, type NodeProps } from '@xyflow/react';
import { ChevronDown, ChevronRight, Trash2 } from 'lucide-react';
import { formatWeekdays } from '../automation-graph';
import type {
  AutomationChain,
  AutomationNode,
  AutomationRun,
  RunStatus,
} from '../automation.types';
import { runStates } from './automation-card';

export const collapsedHeight = 42;

export type ChainFlowNode = Node<
  {
    chain: AutomationChain;
    cards: AutomationNode[];
    runs: AutomationRun[];
    onRename: (name: string) => void;
    onToggle: () => void;
    onDelete: () => void;
  },
  'chain'
>;

function statusText(cards: AutomationNode[], runs: AutomationRun[]) {
  const statuses = cards.map(
    (card) => runs.find((run) => run.type === card.type)?.status,
  );
  const status = (['error', 'running', 'skipped'] satisfies RunStatus[]).find(
    (result) => statuses.includes(result),
  );
  if (status) return runStates[status].label;
  const completed = statuses.filter((result) => result === 'ok').length;
  if (!completed) return 'Chưa chạy';
  return completed === cards.length
    ? runStates.ok.label
    : `Xong ${completed}/${cards.length} bước`;
}

export function ChainFrame({ data, selected }: NodeProps<ChainFlowNode>) {
  const { chain, cards, runs, onRename, onToggle, onDelete } = data;
  const [name, setName] = useState<string | null>(null);
  const root = cards.find((card) => card.timing.mode === 'fixed')?.timing;
  const schedule =
    root?.mode === 'fixed'
      ? `${root.time || '--:--'} ${formatWeekdays(root.weekdays)} · `
      : '';
  const summary = `${schedule}${cards.length} bước · ${statusText(cards, runs)}`;
  const Chevron = chain.collapsed ? ChevronRight : ChevronDown;
  const buttonClass = 'nodrag hover:bg-card rounded p-1';

  return (
    <div
      className={`bg-muted/40 size-full rounded-xl border ${selected ? 'border-primary' : 'border-border'}`}
    >
      <NodeResizer
        isVisible={selected && !chain.collapsed}
        minWidth={Math.min(chain.width, 320)}
        minHeight={Math.min(chain.height, 160)}
      />
      <div className="chain-header bg-muted/80 flex h-10 items-center gap-1 rounded-t-xl px-2">
        <button
          type="button"
          className={buttonClass}
          aria-label={chain.collapsed ? 'Mở rộng chuỗi' : 'Thu gọn chuỗi'}
          aria-expanded={!chain.collapsed}
          onClick={onToggle}
        >
          <Chevron size={16} aria-hidden />
        </button>
        <div className="min-w-0 flex-1">
          {name === null ? (
            <button
              type="button"
              className="nodrag hover:text-primary block max-w-full truncate text-left text-xs font-semibold"
              title={chain.name}
              onClick={() => setName(chain.name)}
            >
              {chain.name || 'Đặt tên chuỗi'}
            </button>
          ) : (
            <input
              aria-label="Tên chuỗi"
              autoFocus
              className="nodrag bg-card border-border block h-4 w-full rounded border px-1 text-xs"
              maxLength={60}
              value={name}
              onFocus={(event) => event.target.select()}
              onChange={(event) => setName(event.target.value)}
              onBlur={() => {
                onRename(name);
                setName(null);
              }}
              onKeyDown={(event) => {
                event.stopPropagation();
                if (event.key === 'Enter') event.currentTarget.blur();
                if (event.key === 'Escape') setName(null);
              }}
            />
          )}
          <p
            className="text-muted-foreground truncate text-xs leading-4"
            title={summary}
          >
            {summary}
          </p>
        </div>
        <button
          type="button"
          className={`${buttonClass} text-destructive`}
          aria-label="Xóa chuỗi"
          onClick={onDelete}
        >
          <Trash2 size={15} aria-hidden />
        </button>
      </div>
    </div>
  );
}
