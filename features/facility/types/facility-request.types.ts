import type { CustomValueChanges } from '@/features/table-column/types/table-column.types';
import {
  FacilityRecordStatus,
  FacilityStatus,
} from '@/shared/constants/enum.constant';

export interface CreateFacilityRequest {
  name: string;
  facilityStatus: FacilityStatus;
  pc07RecordCode: string | null;
  commandCenter: {
    code: string | null;
  };
  streetName: string | null;
  neighborhood: string | null;
  ward: string | null;
  industryId: string | null;
  batchId: string;
  accountId?: string;
  customValues: CustomValueChanges;
}

export interface CreateFacilityListRequest {
  facilityList: {
    customValues: CustomValueChanges;
    name: string;
    facilityStatus: FacilityStatus;
    pc07RecordCode: string | null;
    commandCenter: {
      code: string | null;
    };
    streetName: string | null;
    neighborhood: string | null;
    ward: string | null;
    industryId: string | null;
  }[];
  batchId: string;
  accountId?: string;
}

export interface UpdateFacilityRequest {
  name: string;
  facilityStatus: FacilityStatus;
  facilityRecordStatus: FacilityRecordStatus;
  pc07RecordCode: string | null;
  commandCenter: {
    code: string | null;
  };
  streetName: string | null;
  neighborhood: string | null;
  ward: string | null;
  industryId: string | null;
  customValues: CustomValueChanges;
}

export interface DeleteFacilityListRequest {
  facilityIdList: string[];
}
