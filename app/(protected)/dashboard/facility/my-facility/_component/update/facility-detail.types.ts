import {
  OwnerType,
  FireSafetyApprovalStatus,
  FacilityRecordStatus,
  FacilityClassification,
} from '../../../../../../../lib/constant/enum.constant';

export interface FacilityDetailResponse {
  id: string;
  name: string;
  ownerType: OwnerType;

  pc07RecordCode: string;
  commandCenterCode: string;

  streetName: string;
  neighborhood: string;
  ward: string;

  establishedYear: number;

  fireSafetyApprovalStatus?: FireSafetyApprovalStatus;
  status: FacilityRecordStatus;

  facilityClassificationList: FacilityClassification[];

  subjectToInsurance: boolean;

  numberOfFloors: number;
  totalArea: number;
  volume: number;

  fieldId: string;
  industryId: string;
}
