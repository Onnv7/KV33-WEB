import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';

export interface ShareLink {
  id: string;
  token: string;
  createdAt: string;
  expiresAt: string | null;
  createdByName: string | null;
  viewCount: number;
  lastViewedAt: string | null;
}

const apiOptions = { baseURL: axiosAuth.defaults.baseURL || '/api' };

function batchOptions(batchId: string) {
  return { ...apiOptions, params: { batchId } };
}

function unwrap<T extends object>(body: T | ApiResponse<T>): T {
  return 'data' in body ? body.data : body;
}

function sharesPath(facilityId: string) {
  return `${ApiPath.FACILITY}/${encodeURIComponent(facilityId)}/shares`;
}

export const facilityShareApi = {
  async list(facilityId: string, batchId: string) {
    const { data } = await axiosAuth.get<
      ShareLink[] | ApiResponse<ShareLink[]>
    >(sharesPath(facilityId), batchOptions(batchId));
    return unwrap(data);
  },

  async create(
    facilityId: string,
    batchId: string,
    durationMinutes: number | null,
  ) {
    const { data } = await axiosAuth.post<ShareLink | ApiResponse<ShareLink>>(
      sharesPath(facilityId),
      { durationMinutes },
      batchOptions(batchId),
    );
    return unwrap(data);
  },

  async revoke(shareId: string) {
    await axiosAuth.delete(
      `${ApiPath.FACILITY}/shares/${encodeURIComponent(shareId)}`,
      apiOptions,
    );
  },
};
