import {
  OwnerType,
  FireSafetyApprovalStatus,
  FacilityRecordStatus,
  FacilityAppendix,
} from '../../../../../../../lib/constant/enum.constant';

export interface FacilityDetailResponse {
  id: string;
  name: string;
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
  status: FacilityRecordStatus;

  facilityAppendixList: FacilityAppendix[];

  numberOfFloors: number;
  totalArea: number;
  volume: number;

  fieldId: string;
  industryId: string;
}
