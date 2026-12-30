import type {
  CommandBlocks,
  NotifyMode,
  NotifySettingsInput,
  Reminder,
  ReminderKind,
} from './types/notify.types';

export type SettingsDraft = {
  token: string;
  enabled: boolean;
  mode: NotifyMode;
  webhookBaseUrl: string;
};

export function settingsPayload(draft: SettingsDraft): NotifySettingsInput {
  const token = draft.token.trim();
  const webhookBaseUrl = draft.webhookBaseUrl.trim().replace(/\/+$/, '');
  return {
    ...(token && { token }),
    enabled: draft.enabled,
    mode: draft.mode,
    ...(webhookBaseUrl && { webhookBaseUrl }),
  };
}

export function codeSecondsLeft(expiresAt: string, now: number) {
  return Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 1000)) || 0;
}

export function insertTag(
  text: string,
  start: number,
  end: number,
  tag: string,
) {
  return {
    text: text.slice(0, start) + tag + text.slice(end),
    caret: start + tag.length,
  };
}

const systemCommands = new Set([
  'lienket',
  'huylienket',
  'help',
  'toi',
  'homnay',
]);

export function validateCommandName(name: string) {
  if (!/^[a-z0-9_]{2,20}$/.test(name)) {
    return 'Tên lệnh cần có 2–20 ký tự, gồm chữ thường, chữ số hoặc dấu gạch dưới.';
  }
  return systemCommands.has(name)
    ? 'Tên này đã được dùng cho lệnh hệ thống.'
    : '';
}

export function validateReminders(reminders: Reminder[]) {
  for (const { kind, time, daysBefore } of reminders) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      return 'Vui lòng nhập giờ hợp lệ cho từng loại nhắc.';
    }
    if (
      kind === 'schedule' &&
      (!Number.isInteger(daysBefore) || daysBefore < 0 || daysBefore > 7)
    ) {
      return 'Số ngày nhắc trước phải là số nguyên từ 0 đến 7.';
    }
  }
  return '';
}

const summaryLabels: [ReminderKind, string][] = [
  ['schedule', 'Lịch'],
  ['pending', 'Chưa nhập'],
  ['daily_stats', 'Thống kê'],
  ['word_report', 'Báo cáo Word'],
];

export function summarizeReminders(reminders: Reminder[]) {
  return summaryLabels
    .flatMap(([kind, label]) => {
      const reminder = reminders.find((item) => item.kind === kind);
      if (!reminder?.enabled) return [];
      return kind === 'word_report' ? [label] : [`${label} ${reminder.time}`];
    })
    .join(' · ');
}

export function referencedKeys(reply: string) {
  return Array.from(reply.matchAll(/\{([a-z0-9_]+)\}/g), (match) => match[1]);
}

export function nextBlockKey(prefix: string, taken: string[]) {
  let index = 1;
  while (taken.includes(`${prefix}_${index}`)) index += 1;
  return `${prefix}_${index}`;
}

export function validateBlockKey(
  key: string,
  taken: string[],
  systemTags: string[],
) {
  if (!/^[a-z0-9_]{2,30}$/.test(key)) {
    return 'Tên khối cần có 2–30 ký tự, gồm chữ thường, chữ số hoặc dấu gạch dưới.';
  }
  if (systemTags.includes(`{${key}}`)) return 'Tên này trùng thẻ hệ thống.';
  return taken.includes(key) ? 'Tên khối đã được dùng.' : '';
}

export function renameBlock(
  reply: string,
  blocks: CommandBlocks,
  from: string,
  to: string,
) {
  return {
    reply: reply.replaceAll(`{${from}}`, `{${to}}`),
    blocks: Object.fromEntries(
      Object.entries(blocks).map(([key, block]) => [
        key === from ? to : key,
        block,
      ]),
    ),
  };
}

export function removeBlock(reply: string, blocks: CommandBlocks, key: string) {
  return {
    reply: reply.replaceAll(`{${key}}`, ''),
    blocks: Object.fromEntries(
      Object.entries(blocks).filter(([name]) => name !== key),
    ),
  };
}
