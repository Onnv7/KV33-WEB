import { BatchStatus } from '@/shared/constants/enum.constant';

export interface CreateBatchRequest {
  note?: string | null;
}

export interface UpdateBatchRequest {
  note?: string | null;
  status: BatchStatus;
}
