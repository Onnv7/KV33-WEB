import type { Source } from '@/features/daily-word/types/daily-word.types';
import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';
import type {
  CommandInput,
  CommandPreviewInput,
  LinkCode,
  MyZaloLink,
  NotifyCommand,
  NotifyLink,
  NotifyLogPage,
  NotifySettings,
  NotifySettingsInput,
  NotifyTemplate,
  Reminder,
  ReminderKind,
} from './types/notify.types';

const endpoint = ApiPath.NOTIFY;
const zalo = `${endpoint}/zalo`;

function unwrap<T>(response: T | ApiResponse<T>): T {
  if (
    response &&
    typeof response === 'object' &&
    'data' in response &&
    'success' in response
  ) {
    return response.data;
  }
  return response;
}

export const notifyApi = {
  async getSettings() {
    const { data } = await axiosAuth.get<
      NotifySettings | ApiResponse<NotifySettings>
    >(`${zalo}/settings`);
    return unwrap(data);
  },
  async saveSettings(settings: NotifySettingsInput) {
    const { data } = await axiosAuth.put<
      NotifySettings | ApiResponse<NotifySettings>
    >(`${zalo}/settings`, settings);
    return unwrap(data);
  },
  async verify(token?: string) {
    type Result = { botName: string };
    const { data } = await axiosAuth.post<Result | ApiResponse<Result>>(
      `${zalo}/verify`,
      token ? { token } : {},
    );
    return unwrap(data);
  },
  async sendTest(accountId: string, text: string) {
    await axiosAuth.post(`${zalo}/test`, { accountId, text });
  },
  async getLinks() {
    const { data } = await axiosAuth.get<
      NotifyLink[] | ApiResponse<NotifyLink[]>
    >(`${zalo}/links`);
    return unwrap(data);
  },
  async saveReminders(id: string, reminders: Reminder[]) {
    const { data } = await axiosAuth.put<NotifyLink | ApiResponse<NotifyLink>>(
      `${zalo}/links/${encodeURIComponent(id)}/reminders`,
      reminders,
    );
    return unwrap(data);
  },
  async removeLink(id: string) {
    await axiosAuth.delete(`${zalo}/links/${encodeURIComponent(id)}`);
  },
  async getTemplates() {
    const { data } = await axiosAuth.get<
      NotifyTemplate[] | ApiResponse<NotifyTemplate[]>
    >(`${zalo}/templates`);
    return unwrap(data);
  },
  async saveTemplate(kind: ReminderKind, text: string) {
    await axiosAuth.put(`${zalo}/templates/${kind}`, { text });
  },
  async previewTemplate(kind: ReminderKind, text: string, accountId?: string) {
    type Result = { text: string };
    const { data } = await axiosAuth.post<Result | ApiResponse<Result>>(
      `${zalo}/templates/${kind}/preview`,
      { text, accountId },
    );
    return unwrap(data);
  },
  async getCommands() {
    const { data } = await axiosAuth.get<
      NotifyCommand[] | ApiResponse<NotifyCommand[]>
    >(`${zalo}/commands`);
    return unwrap(data);
  },
  async saveCommand(command: CommandInput, id?: string) {
    if (id) {
      await axiosAuth.put(
        `${zalo}/commands/${encodeURIComponent(id)}`,
        command,
      );
    } else {
      await axiosAuth.post(`${zalo}/commands`, command);
    }
  },
  async removeCommand(id: string) {
    await axiosAuth.delete(`${zalo}/commands/${encodeURIComponent(id)}`);
  },
  async getCommandSources() {
    type Result = { sources: Source[] };
    const { data } = await axiosAuth.get<Result | ApiResponse<Result>>(
      `${zalo}/commands/sources`,
    );
    return unwrap(data).sources;
  },
  async previewCommand(input: CommandPreviewInput) {
    type Result = { text: string };
    const { data } = await axiosAuth.post<Result | ApiResponse<Result>>(
      `${zalo}/commands/preview`,
      input,
    );
    return unwrap(data);
  },
  async getLogs(page: number, pageSize: number) {
    const { data } = await axiosAuth.get<
      NotifyLogPage | ApiResponse<NotifyLogPage>
    >(`${zalo}/logs`, {
      params: { page, pageSize },
    });
    return unwrap(data);
  },
  async getMyLink() {
    type Result = { zalo: MyZaloLink };
    const { data } = await axiosAuth.get<Result | ApiResponse<Result>>(
      `${endpoint}/me/links`,
    );
    return unwrap(data).zalo;
  },
  async createLinkCode() {
    const { data } = await axiosAuth.post<LinkCode | ApiResponse<LinkCode>>(
      `${endpoint}/me/zalo/code`,
    );
    return unwrap(data);
  },
  async removeMyLink() {
    await axiosAuth.delete(`${endpoint}/me/zalo`);
  },
};
