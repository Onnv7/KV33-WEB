import { BatchStatus } from '../../../constant/enum.constant';

export type BatchType = {
  id: string;
  name: string;
  status: BatchStatus;
  createdBy: string;
  createdAt: string;
};
