import { get } from 'http';
import { axiosAuth } from '../lib/axios/auth';
import { ApiPath } from '../lib/constant/api.constant';
import { GetAllBatchListResponse } from '../lib/features/batch/types/batch-response.types';
import { ApiResponse } from '../lib/types/api-response.types';

export const batchApi = {
  getAllBatchList: async ({
    page,
    pageSize,
  }: {
    page: number;
    pageSize: number;
  }) => {
    const { data } = await axiosAuth.get<ApiResponse<GetAllBatchListResponse>>(
      `${ApiPath.BATCH}?page=${page}&pageSize=${pageSize}`,
    );

    return data.data;
  },
};
