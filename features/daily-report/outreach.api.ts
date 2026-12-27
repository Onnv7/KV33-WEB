import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';
import { facetParams } from './facets';
import type {
  Outreach,
  OutreachFilter,
  OutreachSaveBody,
  OutreachSummary,
} from './types/outreach.types';
import type { Pagination, ReportPage } from './types/report.types';

const outreachPath = (id: string) =>
  `${ApiPath.OUTREACH}/${encodeURIComponent(id)}`;

export const outreachApi = {
  async officers() {
    const { data } = await axiosAuth.get<
      ApiResponse<{ id: string; fullName: string }[]>
    >(`${ApiPath.OUTREACH}/officers`);
    return data.data;
  },
  async list(query: OutreachFilter & Pagination) {
    const { data } = await axiosAuth.get<ApiResponse<ReportPage<Outreach>>>(
      ApiPath.OUTREACH,
      {
        params: facetParams(query),
      },
    );
    return data.data;
  },
  async summary(filters: OutreachFilter) {
    const { data } = await axiosAuth.get<ApiResponse<OutreachSummary>>(
      `${ApiPath.OUTREACH}/summary`,
      {
        params: facetParams(
          Object.fromEntries(
            Object.entries(filters).filter(([key]) => key !== 'search'),
          ),
        ),
      },
    );
    return data.data;
  },
  async save(fields: OutreachSaveBody, id?: string) {
    const { data } = id
      ? await axiosAuth.put<ApiResponse<Outreach>>(outreachPath(id), fields)
      : await axiosAuth.post<ApiResponse<Outreach>>(ApiPath.OUTREACH, fields);
    return data.data;
  },
  async remove(id: string) {
    await axiosAuth.delete<ApiResponse>(outreachPath(id));
  },
};
