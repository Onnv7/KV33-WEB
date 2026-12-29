import type { LastUpdate } from '@/shared/types/last-update';
import { BatchStatus } from '@/shared/constants/enum.constant';

export interface GetAllBatchListResponse {
  totalPages: number;
  totalItems: number;
  batchList: {
    id: string;
    number: number | null;
    name: string;
    note: string | null;
    status: BatchStatus;
    createdAt: string;
    updatedAt: string;
    lastUpdate?: LastUpdate;
    facilityCount: number;
  }[];
}
