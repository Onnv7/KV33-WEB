import { BatchStatus } from '../../../constant/enum.constant';

export interface CreateBatchRequest {
  name: string;
}

export interface UpdateBatchRequest {
  name: string;
  status: BatchStatus;
}
