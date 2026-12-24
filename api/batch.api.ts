import { axiosAuth } from '../lib/axios/auth';
import { ApiPath } from '../lib/constant/api.constant';
import {
  CreateBatchRequest,
  UpdateBatchRequest,
} from '../lib/features/batch/types/batch-request.types';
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
