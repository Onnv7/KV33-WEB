import type { LastUpdate } from '@/shared/types/last-update';
import { BatchStatus } from '@/shared/constants/enum.constant';

export interface GetAllBatchListResponse {
  totalPages: number;
  totalItems: number;
  batchList: {
    id: string;
    name: string;
    status: BatchStatus;
    createdAt: string;
    updatedAt: string;
    lastUpdate?: LastUpdate;
    facilityCount: number;
  }[];
}
