import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';
import type { OfficerStatsView, OverviewView } from './types/overview.types';

export async function getOverview(): Promise<OverviewView> {
  const { data } = await axiosAuth.get<ApiResponse<OverviewView>>(
    ApiPath.OVERVIEW,
  );
  return data.data;
}

export async function getOfficerStats(
  day: string,
  range?: { from: string; to: string },
): Promise<OfficerStatsView> {
  const { data } = await axiosAuth.get<ApiResponse<OfficerStatsView>>(
    `${ApiPath.OVERVIEW}/officers`,
    { params: { day, ...range } },
  );
  return data.data;
}
