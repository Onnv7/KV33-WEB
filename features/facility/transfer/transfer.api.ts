import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';

export type TransferStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';

export type FacilityTransfer = {
  id: string;
  batchName: string;
  status: TransferStatus;
  fromAccountId: string;
  fromName: string;
  toAccountId: string;
  toName: string;
  createdByName: string;
  note: string | null;
  createdAt: string;
  decidedAt: string | null;
  decidedByName: string | null;
  facilities: { id: string; name: string }[];
};

const base = `${ApiPath.FACILITY}/transfers`;

export const transferApi = {
  async list() {
    const { data } = await axiosAuth.get<ApiResponse<FacilityTransfer[]>>(base);
    return data.data;
  },
  async officers() {
    const { data } = await axiosAuth.get<
      ApiResponse<{ id: string; fullName: string }[]>
    >(`${base}/officers`);
    return data.data;
  },
  async create(body: {
    facilityIds: string[];
    toAccountId: string;
    note?: string;
  }) {
    const { data } = await axiosAuth.post<ApiResponse<FacilityTransfer[]>>(
      base,
      body,
    );
    return data.data;
  },
  async decide(id: string, action: 'accept' | 'reject' | 'cancel') {
    const { data } = await axiosAuth.post<ApiResponse<FacilityTransfer>>(
      `${base}/${id}/${action}`,
    );
    return data.data;
  },
};
