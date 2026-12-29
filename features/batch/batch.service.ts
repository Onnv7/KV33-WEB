import { batchApi } from './batch.api';
import { BatchStatus } from '@/shared/constants/enum.constant';
import { GetAllBatchListResponse } from './types/batch-response.types';
import { BatchPageType, BatchType } from './types/batch.types';

const ALL_BATCH_PAGE_SIZE = 100;

function mapBatch(
  batch: GetAllBatchListResponse['batchList'][number],
): BatchType {
  return {
    id: batch.id,
    number: batch.number,
    name: batch.name,
    note: batch.note,
    status: batch.status,
    createdAt: batch.createdAt,
    updatedAt: batch.updatedAt,
    lastUpdate: batch.lastUpdate,
    facilityCount: batch.facilityCount,
  };
}

export const batchService = {
  getBatchPage: async (
    page: number = 1,
    pageSize: number = 10,
  ): Promise<BatchPageType> => {
    const response = await batchApi.getAllBatchList({ page, pageSize });
    return {
      batchList: response.batchList.map(mapBatch),
      totalItems: response.totalItems,
    };
  },

  getAllBatchList: async (): Promise<BatchType[]> => {
    const batches: BatchType[] = [];
    let page = 1;
    let totalPages = 1;

    while (page <= totalPages) {
      const response = await batchApi.getAllBatchList({
        page,
        pageSize: ALL_BATCH_PAGE_SIZE,
      });
      batches.push(...response.batchList.map(mapBatch));
      totalPages = response.totalPages;
      if (response.batchList.length === 0) break;
      page += 1;
    }

    return batches;
  },

  createBatch: async (note?: string | null): Promise<void> => {
    await batchApi.createBatch({ note });
  },

  updateBatch: async (
    id: string,
    payload: { note?: string | null; status: BatchStatus },
  ): Promise<void> => {
    await batchApi.updateBatch(id, payload);
  },

  deleteBatch: async (id: string): Promise<void> => {
    await batchApi.deleteBatch(id);
  },
};
