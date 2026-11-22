import {
  FacilityAppendix,
  FacilityRecordStatus,
  FacilityStatus,
  FireSafetyApprovalStatus,
  OwnerType,
} from '../../../constant/enum.constant';

export interface CreateFacilityRequest {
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
  batchId: string;
}

export interface CreateFacilityListRequest {
  facilityList: {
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
  }[];
  batchId: string;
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
}

export interface DeleteFacilityListRequest {
  facilityIdList: string[];
}
