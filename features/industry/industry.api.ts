import { axiosAuth } from '@/shared/api/axios-auth';
import { ApiPath } from '@/shared/api/api-path.constant';
import {
  GetFieldStatisticResponse,
  GetIndustryListResponse,
} from './types/industry-response.types';
import { ApiResponse } from '@/shared/types/api-response.types';

export type IndustryList = 'fields' | 'industries';

export type ManagedField = {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
  inUse: boolean;
};

export type ManagedIndustry = ManagedField & {
  fieldId: string;
  fieldName: string;
};

type ManagedListItem = { fields: ManagedField; industries: ManagedIndustry };

function adminPath(list: IndustryList, id?: string) {
  const path = ApiPath.INDUSTRY + '/admin/' + list;
  return id ? path + '/' + encodeURIComponent(id) : path;
}

export const industryAdminApi = {
  async list<T extends IndustryList>(list: T) {
    const { data } = await axiosAuth.get<ApiResponse<ManagedListItem[T][]>>(
      adminPath(list),
    );
    return data.data;
  },
  async create(
    list: IndustryList,
    item: { name: string; fieldId?: string },
  ) {
    await axiosAuth.post<ApiResponse>(adminPath(list), item);
  },
  async update(
    list: IndustryList,
    id: string,
    change: { name?: string; isActive?: boolean; fieldId?: string },
  ) {
    await axiosAuth.put<ApiResponse>(adminPath(list, id), change);
  },
  async remove(list: IndustryList, id: string) {
    await axiosAuth.delete<ApiResponse>(adminPath(list, id));
  },
};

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
