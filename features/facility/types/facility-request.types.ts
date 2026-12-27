import type { CustomValueChanges } from '@/features/table-column/types/table-column.types';
import {
  FacilityRecordStatus,
  FacilityStatus,
} from '@/shared/constants/enum.constant';

export interface CreateFacilityRequest {
  name: string;
  facilityStatus: FacilityStatus;
  pc07RecordCode: string;
  commandCenter: {
    code: string;
  };
  streetName: string;
  neighborhood: string;
  ward: string;
  industryId: string;
  batchId: string;
  accountId?: string;
  customValues: CustomValueChanges;
}

export interface CreateFacilityListRequest {
  facilityList: {
    customValues: CustomValueChanges;
    name: string;
    facilityStatus: FacilityStatus;
    pc07RecordCode: string;
    commandCenter: {
      code: string;
    };
    streetName: string;
    neighborhood: string;
    ward: string;
    industryId: string;
  }[];
  batchId: string;
  accountId?: string;
}

export interface UpdateFacilityRequest {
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
  industryId: string;
  customValues: CustomValueChanges;
}

export interface DeleteFacilityListRequest {
  facilityIdList: string[];
}
