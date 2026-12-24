import { BatchStatus } from '../../../constant/enum.constant';

export type BatchType = {
  id: string;
  name: string;
  status: BatchStatus;
  createdAt: string;
  updatedAt: string;
  facilityCount: number;
};

export type BatchPageType = {
  batchList: BatchType[];
  totalItems: number;
};
