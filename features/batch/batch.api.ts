import { axiosAuth } from '@/shared/api/axios-auth';
import { ApiPath } from '@/shared/api/api-path.constant';
import {
  CreateBatchRequest,
  UpdateBatchRequest,
} from './types/batch-request.types';
import { GetAllBatchListResponse } from './types/batch-response.types';
import { ApiResponse } from '@/shared/types/api-response.types';

export const batchApi = {
  getAllBatchList: async ({
    page,
    pageSize,
  }: {
    page: number;
    pageSize: number;
  }) => {
    const { data } = await axiosAuth.get<ApiResponse<GetAllBatchListResponse>>(
      ApiPath.BATCH,
      { params: { page, pageSize } },
    );

    return data.data;
  },

  createBatch: async (body: CreateBatchRequest) => {
    await axiosAuth.post<ApiResponse<void>>(ApiPath.BATCH, body);
  },

  updateBatch: async (id: string, body: UpdateBatchRequest) => {
    await axiosAuth.put<ApiResponse<void>>(`${ApiPath.BATCH}/${id}`, body);
  },

  deleteBatch: async (id: string) => {
    await axiosAuth.delete(`${ApiPath.BATCH}/${id}`);
  },
};
