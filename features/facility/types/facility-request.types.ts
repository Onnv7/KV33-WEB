import type { CustomValueChanges } from '@/features/table-column/types/table-column.types';
import { FacilityRecordStatus } from '@/shared/constants/enum.constant';

export interface CreateFacilityRequest {
  name: string;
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

export type QuickEditChanges = Partial<
  Pick<
    UpdateFacilityRequest,
    | 'name'
    | 'pc07RecordCode'
    | 'commandCenter'
    | 'streetName'
    | 'neighborhood'
    | 'ward'
    | 'industryId'
    | 'customValues'
  >
>;

export type BatchUpdateFacilityRequest = {
  items: { facilityId: string; changes: QuickEditChanges }[];
};
