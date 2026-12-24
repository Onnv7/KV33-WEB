import { BatchStatus } from '../../../constant/enum.constant';

export interface GetAllBatchListResponse {
  totalPages: number;
  totalItems: number;
  batchList: {
    id: string;
    name: string;
    status: BatchStatus;
    createdAt: string;
    updatedAt: string;
    facilityCount: number;
  }[];
}
