import type { LastUpdate } from '@/shared/types/last-update';
import { BatchStatus } from '@/shared/constants/enum.constant';

export type BatchType = {
  id: string;
  name: string;
  status: BatchStatus;
  createdAt: string;
  updatedAt: string;
  lastUpdate?: LastUpdate;
  facilityCount: number;
};

export type BatchPageType = {
  batchList: BatchType[];
  totalItems: number;
};
