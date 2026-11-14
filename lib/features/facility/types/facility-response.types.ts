import {
  FacilityClassification,
  FacilityRecordStatus,
  FacilityStatus,
  FireSafetyApprovalStatus,
  OwnerType,
} from '../../../constant/enum.constant';
export type FacilityItemType = {
  id: string;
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
  fireSafetyApprovalStatus: FireSafetyApprovalStatus;
  facilityClassifications: FacilityClassification[];
  subjectToInsurance: boolean;
  facilityScale: {
    numberOfFloors: number;
    totalArea: number;
    volume: number;
  };
  industry: {
    id: string;
    name: string;
  };
  field: {
    id: string;
    name: string;
  };
  editedBy: string;
  managementOfficer: string;
  canDelete: boolean;
};
export type GetAllFacilityResponse = {
  totalItems: number;
  totalPages: number;
  facilityList: FacilityItemType[];
};

export type GetMyFacilityResponse = {
  totalItems: number;
  totalPages: number;
  facilityList: FacilityItemType[];
};

export type GetFacilityStatisticsResponse = {
  totalFacilities: {
    total: number;
    active: number;
    new: number;
    ended: number;
  };

  facilityClassificationStatistics: {
    appendix2Group1: number;
    appendix2Group2: number;
    appendix3: number;
    appendix4: number;
  };

  fireSafetyApprovalStatistics: {
    notSubjectToApproval: number;
    approvedAndAccepted: number;
    approvedNotAccepted: number;
    notApprovedNotAccepted: number;
  };

  insuranceStatistics: {
    subjectToInsurance: number;
    notSubjectToInsurance: number;
  };

  ownerTypeStatistics: {
    individual: number;
    organization: number;
  };
};

export type GetFacilityResponse = {
  id: string;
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
  fireSafetyApprovalStatus: FireSafetyApprovalStatus;
  facilityClassifications: FacilityClassification[];
  subjectToInsurance: boolean;
  facilityScale: {
    numberOfFloors: number;
    totalArea: number;
    volume: number;
  };
  industry: {
    id: string;
    name: string;
  };
  field: {
    id: string;
    name: string;
  };
  editedBy: string;
  managementOfficer: string;
  canDelete: boolean;
};
