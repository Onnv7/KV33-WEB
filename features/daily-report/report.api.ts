import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';
import { facets } from './facets';
import type {
  Pagination,
  PendingFilter,
  PendingReport,
  Report,
  ReportFields,
  ReportFilter,
  ReportPage,
  ReportSummary,
  ReportWindow,
  SummaryFilter,
  WindowTimes,
} from './types/report.types';

async function get<T>(path: string, params?: object) {
  const { data } = await axiosAuth.get<ApiResponse<T>>(ApiPath.REPORT + path, {
    params,
  });
  return data.data;
}

function reportPath(id: string) {
  return `${ApiPath.REPORT}/${encodeURIComponent(id)}`;
}

export const reportApi = {
  pending: (query: PendingFilter & Pagination) =>
    get<ReportPage<PendingReport>>('/pending', query),
  list: (query: ReportFilter & Pagination) =>
    get<ReportPage<Report>>('', query),
  summary: (filters: SummaryFilter) =>
    get<ReportSummary>('/summary', {
      from: filters.from,
      to: filters.to,
      officerId: filters.officerId,
      ...Object.fromEntries(facets.map((facet) => [facet, filters[facet]])),
    }),
  window: () => get<ReportWindow>('/window'),
  async save(id: string, fields: ReportFields) {
    await axiosAuth.put<ApiResponse>(reportPath(id), fields);
  },
  async remove(id: string, withPenalty: boolean) {
    await axiosAuth.delete<ApiResponse>(reportPath(id), {
      params: { withPenalty },
    });
  },
  async setPostponed(id: string, postponed: boolean) {
    const path = `${reportPath(id)}/postponed`;
    if (postponed) {
      await axiosAuth.put<ApiResponse>(path);
    } else {
      await axiosAuth.delete<ApiResponse>(path);
    }
  },
  async setWindow(times: WindowTimes) {
    await axiosAuth.put<ApiResponse>(`${ApiPath.REPORT}/window`, times);
  },
  async setManual(isOpen: boolean) {
    await axiosAuth.put<ApiResponse>(`${ApiPath.REPORT}/window/manual`, {
      isOpen,
    });
  },
};
