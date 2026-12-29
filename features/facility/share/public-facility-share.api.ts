import { sharePath } from './share-rules';
import axios from 'axios';
import type { ApiResponse } from '@/shared/types/api-response.types';

export interface SharedFacility {
  facility: {
    name: string;
    batchName: string;
    fields: { label: string; value: string }[];
  };
  plans: { id: string; caption: string | null }[];
  expiresAt: string | null;
}

const baseURL = process.env.NEXT_PUBLIC_API_URL || '/api';

const client = axios.create({ baseURL, timeout: 10000 });

export const publicFacilityShareApi = {
  async get(token: string, signal: AbortSignal) {
    const { data } = await client.get<
      SharedFacility | ApiResponse<SharedFacility>
    >(sharePath(token), { signal });
    return 'data' in data ? data.data : data;
  },

  planUrl(token: string, planId: string, variant: 'file' | 'thumb') {
    return `${baseURL}${sharePath(token)}/plans/${encodeURIComponent(planId)}/${variant}`;
  },
};
