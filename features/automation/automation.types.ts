import type { Role } from '@/shared/constants/enum.constant';

export type NodeType =
  | 'figures_random'
  | 'report_open'
  | 'report_lock'
  | 'daily_word'
  | 'zalo_word_link';

export type FixedTiming = { mode: 'fixed'; time: string; weekdays: number[] };

export type AfterTiming = {
  mode: 'after';
  parentId: string;
  delayMinutes: number;
};

export type Timing = FixedTiming | AfterTiming;

export type Recipients = { roles: Role[]; accountIds: string[] };

export type AutomationNode = {
  id: string;
  type: NodeType;
  enabled: boolean;
  runOnFailure: boolean;
  timing: Timing;
  config: Recipients | Record<string, never>;
  x: number;
  y: number;
};

export type RunStatus = 'running' | 'ok' | 'error' | 'skipped';

export type AutomationRun = {
  type: NodeType;
  day: string;
  status: RunStatus;
  error: string | null;
  startedAt: string;
  finishedAt: string | null;
};

export type LinkedAccount = { accountId: string; name: string; role: Role };

export type AutomationView = {
  nodes: AutomationNode[];
  today: string;
  runs: AutomationRun[];
  expected: Partial<Record<NodeType, string | null>>;
  systemJobs: { name: string; schedule: string; description: string }[];
  linkedAccounts: LinkedAccount[];
};
