import { industryApi } from '../../../api/industry.api';
import { IndustryFieldType } from '../facility/types/facility.type';
import { IndustryStatisticType } from './types/industry.types';

export const industryService = {
  getIndustryList: async () => {
    const data =
      (await industryApi.getIndustryList()) as unknown as IndustryFieldType[];
    return data;
  },
  getFieldStatistic: async (batchId: string, accountId?: string) => {
    const data = (await industryApi.getFieldStatistic(batchId, accountId)).map(
      (field) => {
        return field as IndustryStatisticType;
      },
    );
    return data;
  },
};
