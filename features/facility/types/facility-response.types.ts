import type { LastUpdate } from '@/shared/types/last-update';
import type { CustomValues } from '@/features/table-column/types/table-column.types';
import {
  FacilityAppendix,
  FacilityRecordStatus,
  FacilityStatus,
  FireSafetyApprovalStatus,
  OwnerType,
} from '@/shared/constants/enum.constant';
export type FacilityItemType = {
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
  lastUpdate?: LastUpdate;
  customValues?: CustomValues | null;
  managementOfficer: string;
  managementOfficerId: string | null;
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
  totalFacilityList: {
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

export type GetFacilityResponse = {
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
  lastUpdate?: LastUpdate;
  customValues?: CustomValues | null;
  managementOfficer: string;
  canDelete: boolean;
};
