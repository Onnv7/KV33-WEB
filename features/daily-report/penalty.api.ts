import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';
import { facets } from './facets';
import type {
  Penalty,
  PenaltyFilter,
  PenaltySaveBody,
  PenaltySummary,
  PenaltySummaryFilter,
} from './types/penalty.types';
import type { Pagination, ReportPage } from './types/report.types';

const penaltyPath = (inspectionId: string) =>
  `${ApiPath.PENALTY}/${encodeURIComponent(inspectionId)}`;

export const penaltyApi = {
  async list(query: PenaltyFilter & Pagination) {
    const { data } = await axiosAuth.get<ApiResponse<ReportPage<Penalty>>>(
      ApiPath.PENALTY,
      { params: { ...query, keyword: query.keyword || undefined } },
    );
    return data.data;
  },
  async summary(filters: PenaltySummaryFilter) {
    const { data } = await axiosAuth.get<ApiResponse<PenaltySummary>>(
      `${ApiPath.PENALTY}/summary`,
      {
        params: {
          from: filters.from,
          to: filters.to,
          officerId: filters.officerId,
          ...Object.fromEntries(facets.map((facet) => [facet, filters[facet]])),
        },
      },
    );
    return data.data;
  },
  async save(inspectionId: string, fields: PenaltySaveBody) {
    await axiosAuth.put<ApiResponse>(penaltyPath(inspectionId), fields);
  },
  async remove(inspectionId: string) {
    await axiosAuth.delete<ApiResponse>(penaltyPath(inspectionId));
  },
};
