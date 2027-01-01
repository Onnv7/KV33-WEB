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
  weekdays: number[];
  notBefore: string | null;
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
  chainId: string | null;
};

export type AutomationChain = {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  collapsed: boolean;
};

export type ReminderSummary = {
  kind: 'schedule' | 'pending' | 'daily_stats';
  label: string;
  enabledCount: number;
  times: string[];
  lastSentOn: string | null;
};

export type InfoCardKey =
  | 'zalo_schedule'
  | 'zalo_pending'
  | 'zalo_daily_stats'
  | 'system_zalo_poll'
  | 'system_zalo_cleanup'
  | 'system_word_cleanup';

export type InfoCard = {
  key: InfoCardKey;
  label: string;
  kind: 'reminder' | 'system';
  summary: string;
  chainId: string | null;
  x: number;
  y: number;
};

export type InfoCardPlacement = Pick<InfoCard, 'key' | 'chainId' | 'x' | 'y'>;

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
  chains: AutomationChain[];
  nodes: AutomationNode[];
  today: string;
  runs: AutomationRun[];
  expected: Partial<Record<NodeType, string | null>>;
  systemJobs: { name: string; schedule: string; description: string }[];
  reminders: ReminderSummary[];
  infoCards: InfoCard[];
  linkedAccounts: LinkedAccount[];
};
