import { industryApi } from './industry.api';
import { IndustryFieldType } from '@/features/industry/types/industry.types';
import { IndustryStatisticType } from './types/industry.types';

export const industryService = {
  getIndustryList: async () => {
    const data =
      (await industryApi.getIndustryList()) as unknown as IndustryFieldType[];
    return data;
  },
  getFieldStatistic: async (batchId: string, accountId?: string) => {
    const data = await industryApi.getFieldStatistic(batchId, accountId);
    return data.fields.map((field) => ({
      ...field,
      appendixColumn: data.appendixColumn,
    })) satisfies IndustryStatisticType[];
  },
};
