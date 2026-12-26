import type { CustomValueChanges } from '@/features/table-column/types/table-column.types';
import { FacilityFormSchema } from './schemas/facility-create.schema';
import { UpdateFacilityRequest } from './types/facility-request.types';
import {
  FacilityItemType,
  GetFacilityResponse,
} from './types/facility-response.types';
import { FacilityInRowType } from './types/facility.types';

export const facilityMapper = {
  convertToMyFacility: (facility: FacilityItemType): FacilityInRowType => {
    return {
      id: facility.id,
      name: facility.name,
      facilityStatus: facility.facilityStatus,
      facilityRecordStatus: facility.facilityRecordStatus,
      ownerType: facility.ownerType,
      pc07RecordCode: facility.pc07RecordCode,
      commandCenter: {
        code: facility.commandCenter?.code ?? '',
      },
      streetName: facility.streetName,
      neighborhood: facility.neighborhood,
      ward: facility.ward,
      fireSafetyApprovalStatus: facility.fireSafetyApprovalStatus,
      facilityAppendixList: facility.facilityAppendixList,
      industry: {
        id: facility.industry.id,
        name: facility.industry.name,
      },
      field: {
        id: facility.field.id,
        name: facility.field.name,
      },
      lastUpdate: facility.lastUpdate,
      customValues: facility.customValues,
      managementOfficer: facility.managementOfficer,
      canDelete: facility.canDelete,
    };
  },
  convertToFacilityViewSchema: (
    facility: GetFacilityResponse,
  ): FacilityFormSchema &
    Pick<GetFacilityResponse, 'lastUpdate' | 'customValues'> => {
    return {
      lastUpdate: facility.lastUpdate,
      customValues: facility.customValues,
      name: facility.name ?? '',
      facilityStatus: facility.facilityStatus ?? '',
      ownerType: facility.ownerType,
      pc07RecordCode: facility.pc07RecordCode ?? '',
      commandCenter: {
        code: facility.commandCenter?.code ?? '',
      },
      streetName: facility.streetName ?? '',
      neighborhood: facility.neighborhood ?? '',
      ward: facility.ward ?? '',
      fireSafetyApprovalStatus: facility.fireSafetyApprovalStatus ?? undefined,
      facilityRecordStatus: facility.facilityRecordStatus,
      facilityAppendixList: facility.facilityAppendixList ?? [],
      fieldId: facility.field.id ?? '',
      industryId: facility.industry?.id ?? '',
    };
  },
  convertToUpdateFacilityRequest: (
    formData: FacilityFormSchema,
    customValues?: CustomValueChanges,
  ): UpdateFacilityRequest => {
    return {
      name: formData.name,
      facilityStatus: formData.facilityStatus ?? '',
      facilityRecordStatus: formData.facilityRecordStatus,
      ownerType: formData.ownerType,
      pc07RecordCode: formData.pc07RecordCode,
      commandCenter: {
        code: formData.commandCenter?.code ?? '',
      },
      streetName: formData.streetName,
      neighborhood: formData.neighborhood,
      ward: formData.ward,
      fireSafetyApprovalStatus: formData.fireSafetyApprovalStatus,
      facilityAppendixList: formData.facilityAppendixList,
      industryId: formData.industryId,
      customValues: customValues ?? {},
    };
  },
};
