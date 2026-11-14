import { batchApi } from '../../../api/batch.api';
import { BatchType } from './types/batch.types';

export const batchService = {
  getAllBatchList: async (page: number = 1, pageSize: number = 10) => {
    const response = await batchApi.getAllBatchList({ page, pageSize });
    const batchList: BatchType[] = response.batchList.map((batch) => ({
      id: batch.id,
      name: batch.name,
      status: batch.status,
      createdBy: batch.createdBy,
      createdAt: batch.createdAt,
    }));
    return batchList;
  },
};
