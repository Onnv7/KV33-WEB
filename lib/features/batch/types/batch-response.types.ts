import { BatchStatus } from '../../../constant/enum.constant';

export interface GetAllBatchListResponse {
  totalPages: number;
  batchList: {
    id: string;
    name: string;
    status: BatchStatus;
    createdBy: string;
    createdAt: string;
  }[];
}
