import type { LastUpdate } from '@/shared/types/last-update';
import type { CustomValues } from '@/features/table-column/types/table-column.types';
import {
  FacilityRecordStatus,
  FacilityStatus,
} from '@/shared/constants/enum.constant';
export type FacilityItemType = {
  id: string;
  name: string;
  facilityStatus: FacilityStatus;
  facilityRecordStatus: FacilityRecordStatus;
  pc07RecordCode: string;
  commandCenter: {
    code: string;
  };
  streetName: string;
  neighborhood: string;
  ward: string;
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
  totalFacilities: {
    total: number;
    active: number;
    new: number;
    ended: number;
  };
  columns: import('@/features/table-column/types/table-column.types').ColumnStatistics[];
};

export type GetFacilityResponse = {
  id: string;
  name: string;
  facilityStatus: FacilityStatus;
  facilityRecordStatus: FacilityRecordStatus;
  pc07RecordCode: string;
  commandCenter: {
    code: string;
  };
  streetName: string;
  neighborhood: string;
  ward: string;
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
