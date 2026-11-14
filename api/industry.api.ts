import { axiosAuth } from '../lib/axios/auth';
import { ApiPath } from '../lib/constant/api.constant';
import {
  GetFieldStatisticResponse,
  GetIndustryListResponse,
} from '../lib/features/industry/types/industry-response.types';
import { ApiResponse } from '../lib/types/api-response.types';

export const industryApi = {
  getIndustryList: async () => {
    const { data } = await axiosAuth.get<
      ApiResponse<GetIndustryListResponse[]>
    >(ApiPath.INDUSTRY);
    return data.data;
  },

  getFieldStatistic: async (batchId: string, accountId?: string) => {
    const { data } = await axiosAuth.get<
      ApiResponse<GetFieldStatisticResponse[]>
    >(ApiPath.INDUSTRY + `/field/statistic`, {
      params: { batchId, accountId },
    });
    return data.data;
  },
};
