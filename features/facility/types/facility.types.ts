import type { LastUpdate } from '@/shared/types/last-update';
import type { CustomValues } from '@/features/table-column/types/table-column.types';
import { FacilityRecordStatus } from '@/shared/constants/enum.constant';

export type FacilityInRowType = {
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

export type FacilityStatisticsType = {
  totalFacilities: {
    total: number;
    active: number;
    new: number;
    ended: number;
  };
  columns: import('@/features/table-column/types/table-column.types').ColumnStatistics[];
};

export type FacilityStatusValue = { id: string; label: string };
