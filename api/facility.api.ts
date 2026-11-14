import { axiosAuth } from '../lib/axios/auth';
import { ApiPath } from '../lib/constant/api.constant';
import {
  FacilityRecordStatus,
  OwnerType,
  FireSafetyApprovalStatus,
  FacilityClassification,
} from '../lib/constant/enum.constant';
import { LoginResponse } from '../lib/features/auth/types/auth-response.types';
import {
  CreateFacilityListRequest,
  CreateFacilityRequest,
  DeleteFacilityListRequest,
  UpdateFacilityRequest,
} from '../lib/features/facility/types/facility-request.types';
import {
  GetAllFacilityResponse,
  GetFacilityResponse,
  GetFacilityStatisticsResponse,
  GetMyFacilityResponse,
} from '../lib/features/facility/types/facility-response.types';
import { ApiResponse } from '../lib/types/api-response.types';

export const facilityApi = {
  getAllFacilityList: async (params: {
    page: number;
    pageSize: number;
    batchId: string;
    key?: string;
    status?: FacilityRecordStatus[];
    ownerType?: OwnerType[];
    fireSafetyApprovalStatus?: FireSafetyApprovalStatus[];
    facilityClassifications?: FacilityClassification[];
    subjectToInsurance?: boolean[];
    industry?: string[];
  }) => {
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
      `/statistics${accountId ? `/account/${accountId}` : ''}/batch/${batchId}` +
      ``;
    const { data } =
      await axiosAuth.get<ApiResponse<GetFacilityStatisticsResponse>>(path);
    return data.data;
  },

  getMyFacilityList: async (
    params: {
      page: number;
      pageSize: number;
      batchId: string;
      key?: string;
      status?: FacilityRecordStatus[];
      ownerType?: OwnerType[];
      fireSafetyApprovalStatus?: FireSafetyApprovalStatus[];
      facilityClassifications?: FacilityClassification[];
      subjectToInsurance?: boolean[];
      industry?: string[];
    },
    accountId: string,
  ) => {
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
