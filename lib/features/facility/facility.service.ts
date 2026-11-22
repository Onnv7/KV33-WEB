import { get } from 'http';
import { axiosAuth } from '../../axios/auth';
import { ApiPath } from '../../constant/api.constant';
import { GetAllFacilityResponse } from './types/facility-response.types';
import {
  FacilityStatisticsType,
  FacilityInRowType,
} from './types/facility.type';
import { fa } from 'zod/locales';
import { facilityApi } from '../../../api/facility.api';
import {
  FacilityRecordStatus,
  OwnerType,
  FireSafetyApprovalStatus,
  FacilityAppendix,
} from '../../constant/enum.constant';

import {
  CreateFacilityListRequest,
  CreateFacilityRequest,
  DeleteFacilityListRequest,
  UpdateFacilityRequest,
} from './types/facility-request.types';
import { FacilityFormSchema } from './schemas/facility-create.schema';
import { AppError } from '../../error/app-error';
import { facilityMapper } from './utils/facility-mapper.utils';

export const facilityService = {
  getAllFacilityList: async ({
    page = 1,
    pageSize = 100,
    batchId,
    key = '',
    status,
    ownerType,
    fireSafetyApprovalStatus,
    facilityAppendixList,
    industry,
  }: {
    page?: number;
    pageSize?: number;
    key?: string;
    batchId: string;
    status?: FacilityRecordStatus[];
    ownerType?: OwnerType[];
    fireSafetyApprovalStatus?: FireSafetyApprovalStatus[];
    facilityAppendixList?: FacilityAppendix[];
    industry?: string[];
  }) => {
    const response = await facilityApi.getAllFacilityList({
      page,
      pageSize,
      batchId,
      key,
      status,
      ownerType,
      fireSafetyApprovalStatus,
      facilityAppendixList,
      industry,
    });
    const facilityList = response.facilityList.map((facility) =>
      facilityMapper.convertToMyFacility(facility),
    );
    return {
      facilityList,
      totalPages: response.totalPages,
      totalItems: response.totalItems,
    };
  },

  getFacilityStatistics: async (batchId: string, accountId?: string) => {
    const facilityStatistics = (await facilityApi.getFacilityStatistics(
      batchId,
      accountId,
    )) as unknown as FacilityStatisticsType;
    return facilityStatistics;
  },

  getMyFacilityList: async ({
    page = 1,
    pageSize = 100,
    batchId,
    accountId,
    key = '',
    status,
    ownerType,
    fireSafetyApprovalStatus,
    facilityAppendixList,
    industry,
  }: {
    page?: number;
    pageSize?: number;
    key?: string;
    accountId: string;
    batchId: string;
    status?: FacilityRecordStatus[];
    ownerType?: OwnerType[];
    fireSafetyApprovalStatus?: FireSafetyApprovalStatus[];
    facilityAppendixList?: FacilityAppendix[];
    industry?: string[];
  }) => {
    const response = await facilityApi.getMyFacilityList(
      {
        page,
        pageSize,
        batchId,
        key,
        status,
        ownerType,
        fireSafetyApprovalStatus,
        facilityAppendixList,
        industry,
      },
      accountId,
    );
    const facilityList = response.facilityList.map((facility) =>
      facilityMapper.convertToMyFacility(facility),
    );
    return {
      facilityList,
      totalPages: response.totalPages,
      totalItems: response.totalItems,
    };
  },
  createFacility: async (data: FacilityFormSchema, batchId: string) => {
    const { fieldId, ...body } = {
      ...data,
      commandCenter: {
        code: data.commandCenter?.code ?? '',
        isDbDeclared: data.commandCenter.isDbDeclared,
        isTransmissionCommitted: data.commandCenter?.isTransmissionCommitted,
        hasInstalledTransmission: data.commandCenter?.hasInstalledTransmission,
      },
      ...(data.fireSafetyApprovalStatus
        ? { fireSafetyApprovalStatus: data.fireSafetyApprovalStatus }
        : {}),
      batchId,
    };

    const response = await facilityApi.createFacility(body);

    return response;
  },
  createFacilityList: async (
    facilitySchemaList: FacilityFormSchema[],
    batchId: string,
  ) => {
    const facilityList = facilitySchemaList.map((facility) => ({
      ...facility,
      commandCenter: {
        code: facility.commandCenter?.code ?? '',
        isDbDeclared: facility.commandCenter.isDbDeclared,
        isTransmissionCommitted:
          facility.commandCenter?.isTransmissionCommitted,
        hasInstalledTransmission:
          facility.commandCenter?.hasInstalledTransmission,
      },
      status: facility.facilityRecordStatus,
      fireSafetyApprovalStatus: facility.fireSafetyApprovalStatus ?? undefined,
    }));

    const response = await facilityApi.createFacilityList({
      facilityList,
      batchId,
    });

    return response;
  },
  getFacility: async (
    facilityId: string,
    batchId: string,
  ): Promise<FacilityFormSchema> => {
    const facility = await facilityApi.getFacility(facilityId, batchId);
    return facilityMapper.convertToFacilityViewSchema(facility);
  },
  updateFacility: async (
    facilityId: string,
    batchId: string,
    formData: FacilityFormSchema,
  ) => {
    const body: UpdateFacilityRequest =
      facilityMapper.convertToUpdateFacilityRequest(formData);
    await facilityApi.updateFacility(facilityId, batchId, body);
    return true;
  },
  deleteFacilityList: async (facilityIdList: string[]) => {
    const body: DeleteFacilityListRequest = {
      facilityIdList: facilityIdList,
    };
    await facilityApi.deleteFacilityList(body);
    return true;
  },
};
