import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';
import type { OverviewView } from './types/overview.types';

export async function getOverview(): Promise<OverviewView> {
  const { data } = await axiosAuth.get<ApiResponse<OverviewView>>(
    ApiPath.OVERVIEW,
  );
  return data.data;
}
