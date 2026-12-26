import type { CustomValueChanges } from '@/features/table-column/types/table-column.types';
import { facilityApi, type FacilityListParams } from './facility.api';
import type { GetAllFacilityResponse } from './types/facility-response.types';
import type { FacilityStatisticsType } from './types/facility.types';
import type {
  DeleteFacilityListRequest,
  UpdateFacilityRequest,
} from './types/facility-request.types';
import { FacilityFormSchema } from './schemas/facility-create.schema';
import { facilityMapper } from './facility-mapper';

type FacilityListOptions = Omit<FacilityListParams, 'page' | 'pageSize'> &
  Partial<Pick<FacilityListParams, 'page' | 'pageSize'>>;

function listParams({
  page = 1,
  pageSize = 100,
  batchId,
  key = '',
  status,
  ownerType,
  fireSafetyApprovalStatus,
  facilityAppendixList,
  industry,
}: FacilityListOptions): FacilityListParams {
  return {
    page,
    pageSize,
    batchId,
    key,
    status,
    ownerType,
    fireSafetyApprovalStatus,
    facilityAppendixList,
    industry,
  };
}

function mapFacilityList({
  facilityList,
  totalPages,
  totalItems,
}: GetAllFacilityResponse) {
  return {
    facilityList: facilityList.map((facility) =>
      facilityMapper.convertToMyFacility(facility),
    ),
    totalPages,
    totalItems,
  };
}

export const facilityService = {
  getAllFacilityList: async (options: FacilityListOptions) => {
    const response = await facilityApi.getAllFacilityList(listParams(options));
    return mapFacilityList(response);
  },

  getFacilityStatistics: async (batchId: string, accountId?: string) => {
    const facilityStatistics = (await facilityApi.getFacilityStatistics(
      batchId,
      accountId,
    )) as unknown as FacilityStatisticsType;
    return facilityStatistics;
  },

  getMyFacilityList: async (
    options: FacilityListOptions & { accountId: string },
  ) => {
    const response = await facilityApi.getMyFacilityList(
      listParams(options),
      options.accountId,
    );
    return mapFacilityList(response);
  },

  createFacility: async (
    data: FacilityFormSchema,
    batchId: string,
    accountId?: string,
    customValues?: CustomValueChanges,
  ) => {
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
      ...(customValues ? { customValues } : {}),
      batchId,
      accountId,
    };

    // fieldId only filters industries in the form.
    void fieldId;
    const response = await facilityApi.createFacility(body);

    return response;
  },
  createFacilityList: async (
    facilitySchemaList: (FacilityFormSchema & {
      customValues?: CustomValueChanges;
    })[],
    batchId: string,
    accountId?: string,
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
      fireSafetyApprovalStatus: facility.fireSafetyApprovalStatus ?? undefined,
    }));

    const response = await facilityApi.createFacilityList({
      facilityList,
      batchId,
      accountId,
    });

    return response;
  },
  getFacility: async (facilityId: string, batchId: string) => {
    const facility = await facilityApi.getFacility(facilityId, batchId);
    return facilityMapper.convertToFacilityViewSchema(facility);
  },
  updateFacility: async (
    facilityId: string,
    batchId: string,
    formData: FacilityFormSchema,
    customValues?: CustomValueChanges,
  ) => {
    const body: UpdateFacilityRequest =
      facilityMapper.convertToUpdateFacilityRequest(formData, customValues);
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
