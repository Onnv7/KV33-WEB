'use client';

import Link from 'next/link';
import type { Node, NodeProps } from '@xyflow/react';
import { Bell, Server } from 'lucide-react';
import { RouteConstant } from '@/shared/constants/route.constant';
import type { InfoCard } from '../automation.types';

export type InfoFlowNode = Node<{ card: InfoCard }, 'info'>;

export function ReminderLink() {
  return (
    <Link
      href={RouteConstant.dashboard.notify.zaloConfiguration}
      className="nodrag text-primary text-xs font-medium hover:underline"
    >
      Cấu hình Zalo
    </Link>
  );
}

export function InfoCardNode({ data, selected }: NodeProps<InfoFlowNode>) {
  const { card } = data;
  const Icon = card.kind === 'reminder' ? Bell : Server;
  return (
    <div
      className={`border-border bg-card text-foreground w-60 space-y-2 rounded-xl border border-dashed p-3 text-left shadow-sm ${
        selected ? 'ring-primary ring-2' : ''
      }`}
    >
      <div className="flex items-center gap-2">
        <span className="bg-muted text-muted-foreground rounded-lg p-1.5">
          <Icon size={16} />
        </span>
        <span className="min-w-0 text-sm font-semibold">{card.label}</span>
      </div>
      <p className="text-muted-foreground text-xs">{card.summary}</p>
      {card.kind === 'reminder' && <ReminderLink />}
    </div>
  );
}
