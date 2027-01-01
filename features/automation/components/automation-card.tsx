'use client';

import { createContext, useContext } from 'react';
import Link from 'next/link';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import {
  Dices,
  FileText,
  Lock,
  LockOpen,
  Send,
  type LucideIcon,
} from 'lucide-react';
import { RouteConstant } from '@/shared/constants/route.constant';
import { Badge, type BadgeTone } from '@/shared/ui/badge';
import { cardNames, timingText, type CardFlowNode } from '../automation-graph';
import type {
  AutomationNode,
  AutomationRun,
  NodeType,
  RunStatus,
} from '../automation.types';

export const cardIcons: Record<NodeType, LucideIcon> = {
  figures_random: Dices,
  report_open: LockOpen,
  report_lock: Lock,
  daily_word: FileText,
  zalo_word_link: Send,
};

export const cardLinks: Record<NodeType, string> = {
  figures_random: RouteConstant.dashboard.settings.figuresRandom,
  report_open: RouteConstant.dashboard.dailyReport.inspections,
  report_lock: RouteConstant.dashboard.dailyReport.inspections,
  daily_word: RouteConstant.dashboard.settings.dailyWord,
  zalo_word_link: RouteConstant.dashboard.notify.zaloConfiguration,
};

export const runStates: Record<RunStatus, { label: string; tone: BadgeTone }> =
  {
    ok: { label: 'Xong', tone: 'emerald' },
    error: { label: 'Lỗi', tone: 'red' },
    skipped: { label: 'Bỏ qua', tone: 'neutral' },
    running: { label: 'Đang chạy', tone: 'sky' },
  };

export function RunBadge({
  run,
  today,
}: {
  run?: AutomationRun;
  today: string;
}) {
  if (!run) return <Badge tone="neutral">Chưa chạy</Badge>;
  const { label, tone } = runStates[run.status];
  const day = run.day.split('-').reverse().slice(0, 2).join('/');
  return (
    <Badge tone={tone}>{run.day === today ? label : `${label} ${day}`}</Badge>
  );
}

export const CardContext = createContext<{
  drafts: Record<string, AutomationNode>;
  errors: Record<string, string>;
  runs: AutomationRun[];
  today: string;
  expected: Partial<Record<NodeType, string>>;
}>({ drafts: {}, errors: {}, runs: [], today: '', expected: {} });

const handleClass = '!size-3 !border-2 !border-card !bg-primary';

export function AutomationCard({ id, selected }: NodeProps<CardFlowNode>) {
  const { drafts, errors, runs, today, expected } = useContext(CardContext);
  const card = drafts[id];
  if (!card) return null;
  const Icon = cardIcons[card.type];
  const error = errors[id];
  const time = expected[card.type];
  return (
    <div
      className={`bg-card text-foreground w-60 space-y-2 rounded-xl border p-3 text-left shadow-sm ${
        error ? 'border-destructive' : 'border-border'
      } ${selected ? 'ring-primary ring-2' : ''} ${card.enabled ? '' : 'opacity-60'}`}
    >
      <Handle type="target" position={Position.Left} className={handleClass} />
      <div className="flex items-center gap-2">
        <span className="bg-primary/10 text-primary rounded-lg p-1.5">
          <Icon size={16} />
        </span>
        <span className="min-w-0 text-sm font-semibold">
          {cardNames[card.type]}
        </span>
      </div>
      <p className="text-xs font-medium">{timingText(card, drafts)}</p>
      {!card.enabled ? (
        <p className="text-muted-foreground text-xs">Đang tắt</p>
      ) : (
        time && (
          <p className="text-muted-foreground text-xs">
            Dự kiến hôm nay {time}
          </p>
        )
      )}
      <div className="flex items-center justify-between gap-2">
        <RunBadge
          run={runs.find((run) => run.type === card.type)}
          today={today}
        />
        <Link
          href={cardLinks[card.type]}
          className="nodrag text-primary text-xs font-medium hover:underline"
        >
          Cấu hình
        </Link>
      </div>
      {error && <p className="text-destructive text-xs">{error}</p>}
      <Handle type="source" position={Position.Right} className={handleClass} />
    </div>
  );
}
