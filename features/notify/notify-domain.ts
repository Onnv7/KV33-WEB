import type {
  NotifyMode,
  NotifySettingsInput,
  Reminder,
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
