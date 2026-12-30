import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';

export type AutomaticJob = {
  key: string;
  name: string;
  description: string;
  schedule: string;
  enabled: boolean;
  configurable: boolean;
  lastRunAt: string | null;
  lastResult: string | null;
  editPath: string | null;
};

export type FiguresReminder = {
  enabled: boolean;
  times: string[];
  skipWeekends: boolean;
  adminSummary: boolean;
};

export type FiguresReminderOutcome = {
  sent: number;
  failed: number;
  skipped: 'locked' | 'weekend' | null;
};

const figuresReminderPath = `${ApiPath.SETTINGS}/figures-reminder`;

export const settingsApi = {
  async jobs() {
    const { data } = await axiosAuth.get<ApiResponse<AutomaticJob[]>>(
      `${ApiPath.SETTINGS}/jobs`,
    );
    return data.data;
  },
  async figuresReminder() {
    const { data } =
      await axiosAuth.get<ApiResponse<FiguresReminder>>(figuresReminderPath);
    return data.data;
  },
  async saveFiguresReminder(body: FiguresReminder) {
    const { data } = await axiosAuth.put<ApiResponse<FiguresReminder>>(
      figuresReminderPath,
      body,
    );
    return data.data;
  },
  async runFiguresReminder() {
    const { data } = await axiosAuth.post<ApiResponse<FiguresReminderOutcome>>(
      `${figuresReminderPath}/run`,
    );
    return data.data;
  },
};
