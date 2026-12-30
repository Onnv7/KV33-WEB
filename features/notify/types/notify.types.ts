import type { PlaceholderSource } from '@/features/daily-word/types/daily-word.types';
import type { Role } from '@/shared/constants/enum.constant';

export type NotifyMode = 'polling' | 'webhook';

export type NotifySettingsInput = {
  token?: string;
  enabled: boolean;
  mode: NotifyMode;
  webhookBaseUrl?: string;
};

export type NotifySettings = {
  hasToken: boolean;
  tokenMasked: string | null;
  enabled: boolean;
  mode: NotifyMode;
  webhookBaseUrl: string | null;
  webhookUrl: string | null;
  botName: string | null;
  publicUrlConfigured: boolean;
  lastPollAt: string | null;
  lastError: string | null;
};

export type ReminderKind = 'schedule' | 'pending' | 'daily_stats';

export type TemplateKind = ReminderKind | 'word_report';

export type Reminder = {
  kind: ReminderKind;
  enabled: boolean;
  time: string;
  daysBefore: number;
};

export type NotifyLink = {
  id: string;
  accountId: string;
  accountName: string;
  username: string;
  role: Role;
  displayName: string | null;
  linkedAt: string;
  reminders: Reminder[];
};

export type NotifyTag = { tag: string; label: string };

export type NotifyTemplate = {
  kind: TemplateKind;
  text: string;
  tags: NotifyTag[];
};

export type CommandPeriod = 'today' | 'yesterday' | 'this_week' | 'this_month';

export type CommandBlocks = Record<string, PlaceholderSource>;

export type CommandInput = {
  name: string;
  description: string;
  roles: Role[];
  reply: string;
  enabled: boolean;
  blocks: CommandBlocks;
  period: CommandPeriod;
  mine: boolean;
};

export type CommandPreviewInput = Pick<
  CommandInput,
  'reply' | 'blocks' | 'period' | 'mine'
> & { accountId?: string };

export type NotifyCommand = CommandInput & { id: string; system?: boolean };

export type NotifyLog = {
  id: string;
  at: string;
  accountName: string | null;
  kind: string;
  ok: boolean;
  error: string | null;
  preview: string;
};

export type NotifyLogPage = { items: NotifyLog[]; totalItems: number };

export type MyZaloLink = {
  linked: boolean;
  displayName: string | null;
  botName: string | null;
  enabled: boolean;
};

export type LinkCode = { code: string; expiresAt: string };
