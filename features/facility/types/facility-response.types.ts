import type { LastUpdate } from '@/shared/types/last-update';
import type { CustomValues } from '@/features/table-column/types/table-column.types';
import { FacilityRecordStatus } from '@/shared/constants/enum.constant';
export type FacilityItemType = {
  id: string;
  name: string;
  facilityRecordStatus: FacilityRecordStatus;
  pc07RecordCode: string | null;
  commandCenter: {
    code: string | null;
  };
  streetName: string | null;
  neighborhood: string | null;
  ward: string | null;
  industry: {
    id: string;
    name: string;
  } | null;
  field: {
    id: string;
    name: string;
  } | null;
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
  facilityRecordStatus: FacilityRecordStatus;
  pc07RecordCode: string | null;
  commandCenter: {
    code: string | null;
  };
  streetName: string | null;
  neighborhood: string | null;
  ward: string | null;
  industry: {
    id: string;
    name: string;
  } | null;
  field: {
    id: string;
    name: string;
  } | null;
  lastUpdate?: LastUpdate;
  customValues?: CustomValues | null;
  managementOfficer: string;
  canDelete: boolean;
};
export type BatchUpdateFacilityResponse = {
  saved: string[];
  failed: { facilityId: string; message: string }[];
};
