import {
  FacilityAppendix,
  FacilityRecordStatus,
  FacilityStatus,
  FireSafetyApprovalStatus,
  OwnerType,
} from '../../../constant/enum.constant';

export type FacilityInViewType = {};
export type FacilityInRowType = {
  id: string;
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
  fireSafetyApprovalStatus: FireSafetyApprovalStatus;
  facilityAppendixList: FacilityAppendix[];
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

export type FacilityStatisticsType = {
  totalFacilities: {
    total: number;
    active: number;
    new: number;
    ended: number;
  };

  facilityAppendixStatistics: {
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

  ownerTypeStatistics: {
    individual: number;
    organization: number;
  };
};

export interface IndustryFieldType {
  field: {
    id: string;
    name: string;
    code: string;
  };
  industries: {
    id: string;
    name: string;
    code: string;
  }[];
}

export interface SelectedFieldType {}
