import { BatchStatus } from '@/shared/constants/enum.constant';

export interface CreateBatchRequest {
  name: string;
}

export interface UpdateBatchRequest {
  name: string;
  status: BatchStatus;
}
