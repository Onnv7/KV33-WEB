import type { CustomValueChanges } from '@/features/table-column/types/table-column.types';
import {
  FacilityAppendix,
  FacilityRecordStatus,
  FacilityStatus,
  FireSafetyApprovalStatus,
  OwnerType,
} from '@/shared/constants/enum.constant';

export interface CreateFacilityRequest {
  name: string;
  facilityStatus: FacilityStatus;
  ownerType: OwnerType;
  pc07RecordCode: string;
  commandCenter: {
    code: string;
    isDbDeclared: boolean;
    isTransmissionCommitted: boolean;
    hasInstalledTransmission: boolean;
  };
  streetName: string;
  neighborhood: string;
  ward: string;
  establishedYear: number;
  fireSafetyApprovalStatus?: FireSafetyApprovalStatus;
  facilityAppendixList: FacilityAppendix[];
  numberOfFloors: number;
  totalArea: number;
  volume: number;
  industryId: string;
  batchId: string;
  accountId?: string;
  customValues?: CustomValueChanges;
}

export interface CreateFacilityListRequest {
  facilityList: {
    customValues?: CustomValueChanges;
    name: string;
    facilityStatus: FacilityStatus;
    ownerType: OwnerType;
    pc07RecordCode: string;
    commandCenter: {
      code: string;
      isDbDeclared: boolean;
      isTransmissionCommitted: boolean;
      hasInstalledTransmission: boolean;
    };
    streetName: string;
    neighborhood: string;
    ward: string;
    establishedYear: number;
    fireSafetyApprovalStatus?: FireSafetyApprovalStatus;
    facilityAppendixList: FacilityAppendix[];
    numberOfFloors: number;
    totalArea: number;
    volume: number;
    industryId: string;
  }[];
  batchId: string;
  accountId?: string;
}

export interface UpdateFacilityRequest {
  name: string;
  facilityStatus: FacilityStatus;
  facilityRecordStatus: FacilityRecordStatus;
  ownerType: OwnerType;
  pc07RecordCode: string;
  commandCenter: {
    code: string;
    isDbDeclared: boolean;
    isTransmissionCommitted: boolean;
    hasInstalledTransmission: boolean;
  };
  streetName: string;
  neighborhood: string;
  ward: string;
  establishedYear: number;
  fireSafetyApprovalStatus?: FireSafetyApprovalStatus;
  facilityAppendixList: FacilityAppendix[];
  numberOfFloors: number;
  totalArea: number;
  volume: number;
  industryId: string;
  customValues?: CustomValueChanges;
}

export interface DeleteFacilityListRequest {
  facilityIdList: string[];
}
