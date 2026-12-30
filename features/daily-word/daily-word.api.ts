import { getAdapter, isAxiosError, type AxiosRequestConfig } from 'axios';
import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';
import type {
  Outline,
  ReportFile,
  Source,
  TemplateSettings,
  TemplateView,
  TextEdit,
} from './types/daily-word.types';

const endpoint = ApiPath.DAILY_WORD;
const apiOptions = { baseURL: axiosAuth.defaults.baseURL || '/api' };

const blobOptions = {
  ...apiOptions,
  responseType: 'blob',
  adapter: async (config) => {
    try {
      return await getAdapter(axiosAuth.defaults.adapter)(config);
    } catch (error) {
      if (isAxiosError(error) && error.response?.data instanceof Blob) {
        const body = await error.response.data.text();
        try {
          error.response.data = JSON.parse(body);
        } catch {
          error.response.data = body;
        }
      }
      throw error;
    }
  },
} satisfies AxiosRequestConfig;

function unwrap<T extends object>(body: T | ApiResponse<T>): T {
  return 'data' in body ? body.data : body;
}

function reportPath(id: string) {
  return `${endpoint}/reports/${encodeURIComponent(id)}`;
}

export const dailyWordApi = {
  async getTemplate() {
    const { data } = await axiosAuth.get<
      TemplateView | ApiResponse<TemplateView>
    >(`${endpoint}/template`, apiOptions);
    return unwrap(data);
  },
  async saveTemplate(body: TemplateSettings) {
    const { data } = await axiosAuth.put<
      TemplateView | ApiResponse<TemplateView>
    >(`${endpoint}/template`, body, apiOptions);
    return unwrap(data);
  },
  async outline(settings: TemplateSettings, date: string) {
    const { data } = await axiosAuth.post<Outline | ApiResponse<Outline>>(
      `${endpoint}/outline`,
      settings,
      { ...apiOptions, params: { date } },
    );
    return unwrap(data);
  },
  async uploadTemplate(file: File) {
    const body = new FormData();
    body.append('file', file);
    const { data } = await axiosAuth.post<
      TemplateView | ApiResponse<TemplateView>
    >(`${endpoint}/template/file`, body, {
      ...apiOptions,
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrap(data);
  },
  downloadTemplate() {
    return axiosAuth.get<Blob>(`${endpoint}/template/file`, blobOptions);
  },
  async resetTemplate() {
    const { data } = await axiosAuth.post<
      TemplateView | ApiResponse<TemplateView>
    >(`${endpoint}/template/reset`, undefined, apiOptions);
    return unwrap(data);
  },
  async editText(edits: TextEdit[]) {
    const { data } = await axiosAuth.put<
      TemplateView | ApiResponse<TemplateView>
    >(`${endpoint}/template/text`, { edits }, apiOptions);
    return unwrap(data);
  },
  async restore() {
    const { data } = await axiosAuth.post<
      TemplateView | ApiResponse<TemplateView>
    >(`${endpoint}/template/restore`, undefined, apiOptions);
    return unwrap(data);
  },
  async getSources() {
    type SourcesView = { sources: Source[] };
    const { data } = await axiosAuth.get<
      SourcesView | ApiResponse<SourcesView>
    >(`${endpoint}/sources`, apiOptions);
    return unwrap(data).sources;
  },
  preview(date: string) {
    return axiosAuth.post<Blob>(`${endpoint}/preview`, undefined, {
      ...blobOptions,
      params: { date },
    });
  },
  async getReports() {
    const { data } = await axiosAuth.get<
      ReportFile[] | ApiResponse<ReportFile[]>
    >(`${endpoint}/reports`, apiOptions);
    return unwrap(data);
  },
  async createReport(date: string) {
    const { data } = await axiosAuth.post<ReportFile | ApiResponse<ReportFile>>(
      `${endpoint}/reports`,
      undefined,
      { ...apiOptions, params: { date } },
    );
    return unwrap(data);
  },
  downloadReport(id: string) {
    return axiosAuth.get<Blob>(`${reportPath(id)}/file`, blobOptions);
  },
  async deleteReport(id: string) {
    await axiosAuth.delete(reportPath(id), apiOptions);
  },
};
