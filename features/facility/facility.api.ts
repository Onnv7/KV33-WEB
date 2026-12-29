import { axiosAuth } from '@/shared/api/axios-auth';
import { ApiPath } from '@/shared/api/api-path.constant';
import { FacilityRecordStatus } from '@/shared/constants/enum.constant';
import {
  BatchUpdateFacilityRequest,
  CreateFacilityListRequest,
  CreateFacilityRequest,
  DeleteFacilityListRequest,
  UpdateFacilityRequest,
} from './types/facility-request.types';
import {
  BatchUpdateFacilityResponse,
  GetAllFacilityResponse,
  GetFacilityResponse,
  GetFacilityStatisticsResponse,
  GetMyFacilityResponse,
} from './types/facility-response.types';
import { ApiResponse } from '@/shared/types/api-response.types';

export type FacilityListParams = {
  page: number;
  pageSize: number;
  batchId: string;
  key?: string;
  status?: FacilityRecordStatus[];
  industry?: string[];
  ward?: string[];
  officer?: string[];
  columns?: string[];
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
};

export type FacilityFilters = Omit<
  FacilityListParams,
  'page' | 'pageSize' | 'batchId' | 'sortBy' | 'sortDir'
>;

export const facilityApi = {
  batchUpdate: async (batchId: string, body: BatchUpdateFacilityRequest) => {
    const { data } = await axiosAuth.patch<ApiResponse<BatchUpdateFacilityResponse>>(
      ApiPath.FACILITY + '/batch-update',
      body,
      { params: { batchId } },
    );
    return data.data;
  },

  getAllFacilityList: async (params: FacilityListParams) => {
    const { data } = await axiosAuth.get<ApiResponse<GetAllFacilityResponse>>(
      ApiPath.FACILITY,
      {
        params,
        paramsSerializer: {
          indexes: null,
        },
      },
    );

    return data.data;
  },

  getFacilityStatistics: async (batchId: string, accountId?: string) => {
    const path =
      ApiPath.FACILITY +
      `/statistics${accountId ? `/account/${accountId}` : ''}/batch/${batchId}`;
    const { data } =
      await axiosAuth.get<ApiResponse<GetFacilityStatisticsResponse>>(path);
    return data.data;
  },

  getMyFacilityList: async (params: FacilityListParams, accountId: string) => {
    const { data } = await axiosAuth.get<ApiResponse<GetMyFacilityResponse>>(
      ApiPath.FACILITY + `/account/${accountId}`,
      {
        params,
        paramsSerializer: {
          indexes: null,
        },
      },
    );

    return data.data;
  },

  createFacility: async (body: CreateFacilityRequest) => {
    const { data } = await axiosAuth.post<ApiResponse>(ApiPath.FACILITY, body);

    return data.data;
  },

  createFacilityList: async (body: CreateFacilityListRequest) => {
    const { data } = await axiosAuth.post<ApiResponse>(
      ApiPath.FACILITY + `/list`,
      body,
    );

    return data.data;
  },
  getFacility: async (facilityId: string, batchId: string) => {
    const { data } = await axiosAuth.get<ApiResponse<GetFacilityResponse>>(
      ApiPath.FACILITY + `/${facilityId}`,
      { params: { batchId } },
    );

    return data.data;
  },
  updateFacility: async (
    facilityId: string,
    batchId: string,
    body: UpdateFacilityRequest,
  ) => {
    const { data } = await axiosAuth.put<ApiResponse<void>>(
      ApiPath.FACILITY + `/${facilityId}`,
      body,
      { params: { batchId } },
    );

    return data.data;
  },
  deleteFacilityList: async (body: DeleteFacilityListRequest) => {
    const { data } = await axiosAuth.delete<ApiResponse<void>>(
      ApiPath.FACILITY + `/delete-facility-list`,
      { data: body },
    );

    return data.data;
  },
};
