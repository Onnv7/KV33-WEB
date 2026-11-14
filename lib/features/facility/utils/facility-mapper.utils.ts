import { FacilityFormSchema } from '../schemas/facility-create.schema';
import { UpdateFacilityRequest } from '../types/facility-request.types';
import {
  FacilityItemType,
  GetFacilityResponse,
} from '../types/facility-response.types';
import { FacilityInRowType } from '../types/facility.type';

export const facilityMapper = {
  convertToMyFacility: (facility: FacilityItemType): FacilityInRowType => {
    return {
      id: facility.id,
      name: facility.name,
      facilityStatus: facility.facilityStatus,
      facilityRecordStatus: facility.facilityRecordStatus,
      ownerType: facility.ownerType,
      pc07RecordCode: facility.pc07RecordCode,
      commandCenterCode: facility.commandCenterCode,
      streetName: facility.streetName,
      neighborhood: facility.neighborhood,
      ward: facility.ward,
      establishedYear: facility.establishedYear,
      fireSafetyApprovalStatus: facility.fireSafetyApprovalStatus,
      facilityClassifications: facility.facilityClassifications,
      subjectToInsurance: facility.subjectToInsurance,
      facilityScale: {
        numberOfFloors: facility.facilityScale.numberOfFloors,
        totalArea: facility.facilityScale.totalArea,
        volume: facility.facilityScale.volume,
      },
      industry: {
        id: facility.industry.id,
        name: facility.industry.name,
      },
      field: {
        id: facility.field.id,
        name: facility.field.name,
      },
      editedBy: facility.editedBy,
      managementOfficer: facility.managementOfficer,
      canDelete: facility.canDelete,
    };
  },
  convertToFacilityViewSchema: (
    facility: GetFacilityResponse,
  ): FacilityFormSchema => {
    return {
      name: facility.name ?? '',
      facilityStatus: facility.facilityStatus ?? '',
      ownerType: facility.ownerType,
      pc07RecordCode: facility.pc07RecordCode ?? '',
      commandCenterCode: facility.commandCenterCode ?? '',
      streetName: facility.streetName ?? '',
      neighborhood: facility.neighborhood ?? '',
      ward: facility.ward ?? '',
      establishedYear: facility.establishedYear ?? new Date().getFullYear(),
      fireSafetyApprovalStatus: facility.fireSafetyApprovalStatus ?? undefined,
      facilityRecordStatus: facility.facilityRecordStatus,
      facilityClassificationList: facility.facilityClassifications ?? [],
      subjectToInsurance: facility.subjectToInsurance ?? false,
      numberOfFloors: facility.facilityScale?.numberOfFloors ?? 0,
      totalArea: facility.facilityScale?.totalArea ?? 0,
      volume: facility.facilityScale?.volume ?? 0,
      fieldId: facility.field.id ?? '',
      industryId: facility.industry?.id ?? '',
    };
  },
  convertToUpdateFacilityRequest: (
    formData: FacilityFormSchema,
  ): UpdateFacilityRequest => {
    return {
      name: formData.name,
      facilityStatus: formData.facilityStatus ?? '',
      facilityRecordStatus: formData.facilityRecordStatus,
      ownerType: formData.ownerType,
      pc07RecordCode: formData.pc07RecordCode,
      commandCenterCode: formData.commandCenterCode,
      streetName: formData.streetName,
      neighborhood: formData.neighborhood,
      ward: formData.ward,
      establishedYear: formData.establishedYear,
      fireSafetyApprovalStatus: formData.fireSafetyApprovalStatus,
      facilityClassificationList: formData.facilityClassificationList,
      subjectToInsurance: formData.subjectToInsurance,
      numberOfFloors: formData.numberOfFloors,
      totalArea: formData.totalArea,
      volume: formData.volume,
      industryId: formData.industryId,
    };
  },
};
