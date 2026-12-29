import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';

export interface FacilityPlan {
  id: string;
  caption: string | null;
  position: number;
  size: number;
  createdAt: string;
  uploadedByName: string | null;
}

interface FacilityPlanUsage {
  count: number;
  bytes: number;
}

const apiOptions = { baseURL: axiosAuth.defaults.baseURL || '/api' };

function batchOptions(batchId: string) {
  return { ...apiOptions, params: { batchId } };
}

function unwrap<T extends object>(body: T | ApiResponse<T>): T {
  return 'data' in body ? body.data : body;
}

function plansPath(facilityId: string) {
  return `${ApiPath.FACILITY}/${encodeURIComponent(facilityId)}/plans`;
}

function planPath(facilityId: string, imageId: string) {
  return `${plansPath(facilityId)}/${encodeURIComponent(imageId)}`;
}

export const facilityPlansApi = {
  async list(facilityId: string, batchId: string) {
    const { data } = await axiosAuth.get<
      FacilityPlan[] | ApiResponse<FacilityPlan[]>
    >(plansPath(facilityId), batchOptions(batchId));
    return unwrap(data);
  },

  async upload(
    facilityId: string,
    batchId: string,
    { image, thumb }: { image: Blob; thumb: Blob },
    onProgress: (percentage: number) => void,
  ) {
    const body = new FormData();
    body.append('image', image, 'plan.jpg');
    body.append('thumb', thumb, 'thumb.jpg');

    const { data } = await axiosAuth.post<
      FacilityPlan | ApiResponse<FacilityPlan>
    >(plansPath(facilityId), body, {
      ...batchOptions(batchId),
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: ({ progress }) => {
        if (progress !== undefined) onProgress(Math.round(progress * 100));
      },
    });
    return unwrap(data);
  },

  async updateCaption(
    facilityId: string,
    batchId: string,
    imageId: string,
    caption: string,
  ) {
    const { data } = await axiosAuth.patch<
      FacilityPlan | ApiResponse<FacilityPlan>
    >(planPath(facilityId, imageId), { caption }, batchOptions(batchId));
    return unwrap(data);
  },

  async reorder(facilityId: string, batchId: string, ids: string[]) {
    const { data } = await axiosAuth.put<
      FacilityPlan[] | ApiResponse<FacilityPlan[]>
    >(`${plansPath(facilityId)}/order`, { ids }, batchOptions(batchId));
    return unwrap(data);
  },

  async remove(facilityId: string, batchId: string, imageId: string) {
    await axiosAuth.delete(
      planPath(facilityId, imageId),
      batchOptions(batchId),
    );
  },

  async getImage(
    facilityId: string,
    batchId: string,
    imageId: string,
    variant: 'file' | 'thumb',
  ) {
    const { data } = await axiosAuth.get<Blob>(
      `${planPath(facilityId, imageId)}/${variant}`,
      {
        ...batchOptions(batchId),
        responseType: 'blob',
      },
    );
    return data;
  },

  async getUsage() {
    const { data } = await axiosAuth.get<
      FacilityPlanUsage | ApiResponse<FacilityPlanUsage>
    >(`${ApiPath.FACILITY}/plans/usage`, apiOptions);
    return unwrap(data);
  },
};
