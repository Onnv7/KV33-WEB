import {
  FacilityClassification,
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
  commandCenterCode: string;
  streetName: string;
  neighborhood: string;
  ward: string;
  establishedYear: number;
  fireSafetyApprovalStatus?: FireSafetyApprovalStatus;
  facilityClassificationList: FacilityClassification[];
  subjectToInsurance: boolean;
  numberOfFloors: number;
  totalArea: number;
  volume: number;
  industryId: string;
  batchId: string;
}

export interface CreateFacilityListRequest {
  facilities: {
    name: string;
    facilityStatus: FacilityStatus;
    facilityRecordStatus: FacilityRecordStatus;
    ownerType: OwnerType;
    pc07RecordCode: string;
    commandCenterCode: string;
    streetName: string;
    neighborhood: string;
    ward: string;
    establishedYear: number;
    fireSafetyApprovalStatus?: FireSafetyApprovalStatus;
    facilityClassificationList: FacilityClassification[];
    subjectToInsurance: boolean;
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
  commandCenterCode: string;
  streetName: string;
  neighborhood: string;
  ward: string;
  establishedYear: number;
  fireSafetyApprovalStatus?: FireSafetyApprovalStatus;
  facilityClassificationList: FacilityClassification[];
  subjectToInsurance: boolean;
  numberOfFloors: number;
  totalArea: number;
  volume: number;
  industryId: string;
}

export interface DeleteFacilityListRequest {
  facilityIdList: string[];
}
