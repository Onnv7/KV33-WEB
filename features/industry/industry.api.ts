import { axiosAuth } from '@/shared/api/axios-auth';
import { ApiPath } from '@/shared/api/api-path.constant';
import {
  GetFieldStatisticResponse,
  GetIndustryListResponse,
} from './types/industry-response.types';
import { ApiResponse } from '@/shared/types/api-response.types';

export const industryApi = {
  getIndustryList: async () => {
    const { data } = await axiosAuth.get<
      ApiResponse<GetIndustryListResponse[]>
    >(ApiPath.INDUSTRY);
    return data.data;
  },

  getFieldStatistic: async (batchId: string, accountId?: string) => {
    const { data } = await axiosAuth.get<
      ApiResponse<{
        appendixColumn: GetFieldStatisticResponse['appendixColumn'];
        fields: GetFieldStatisticResponse[];
      }>
    >(ApiPath.INDUSTRY + `/field/statistic`, {
      params: { batchId, accountId },
    });
    return data.data;
  },
};
