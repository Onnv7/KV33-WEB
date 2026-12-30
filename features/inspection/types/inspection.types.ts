import type {
  CustomValueChanges,
  CustomValues,
} from '@/features/table-column/types/table-column.types';
import type { CatalogItem } from '@/features/catalog/types/catalog.types';
import type { LastUpdate } from '@/shared/types/last-update';
import type { FacilityStatusValue } from '@/features/facility/types/facility.types';

export type InspectionStatus =
  'UPCOMING' | 'DUE_TODAY' | 'OVERDUE' | 'RESCHEDULED' | 'REPORTED';

export type RegistrationBatch = {
  id: string;
  name: string;
};

export type InspectionFacility = {
  id: string;
  name: string;
  pc07RecordCode: string | null;
  streetName?: string | null;
  neighborhood?: string | null;
  ward?: string | null;
};

export type InspectionSchedule = {
  facilityValues: CustomValues | null;
  scheduleValues: CustomValues | null;
  id: string;
  accountId: string;
  officerName: string;
  postponed: boolean;
  late: boolean;
  canEdit: boolean;
  canDelete: boolean;
  facility: InspectionFacility;
  type: CatalogItem;
  registrationNote: string | null;
  inspectionDay: string | null;
  inspectionStatus: InspectionStatus;
  lastUpdate?: LastUpdate;
  result: {
    insuranceRequired: boolean | null;
    customValues?: CustomValues | null;
    inspectedOn: string | null;
    facilityStatus: FacilityStatusValue | null;
    note: string | null;
  } | null;
};

export type InspectionScheduleList = {
  facilityList: InspectionSchedule[];
  totalItems: number;
  totalPages: number;
};

export type InspectionScheduleQuery = {
  page: number;
  pageSize: number;
  key?: string;
  from: string;
  to: string;
  statusList?: InspectionStatus[];
  accountId?: string;
  ward?: string[];
  type?: string[];
  officer?: string[];
  columns?: string[];
  source?: string[];
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
};

export type InspectionCounters = {
  registered: number;
  reported: number;
  overdue: number;
  rescheduled: number;
  late: number;
};

type InspectionOfficerStatistics = InspectionCounters & {
  accountId: string;
  officerName: string;
};

export type InspectionStatistics = {
  total: InspectionCounters;
  officers: InspectionOfficerStatistics[];
};

type RegisterInspectionItem = {
  facilityId: string;
  date: string;
  note: string;
  scheduleValues?: CustomValueChanges;
};

export type RegisterInspectionPayload = {
  typeId: string;
  accountId?: string;
  inspectionRegisterList: RegisterInspectionItem[];
};

export type UpdateInspectionPayload = {
  accountId?: string;
  facilityId?: string;
  date?: string;
  typeId?: string;
  note?: string;
  scheduleValues?: CustomValueChanges;
};

export type ImportEntry = {
  facilityId: string;
  date: string;
  typeId: string;
  note?: string;
  accountId?: string;
  scheduleValues?: CustomValueChanges;
};

export type ImportResult = {
  created: number;
  errors: {
    index: number;
    column?: string;
    reason:
      | 'unmanaged'
      | 'facility-unavailable'
      | 'duplicate'
      | 'type-unavailable'
      | 'invalid-date'
      | 'officer-unavailable'
      | 'invalid-values';
  }[];
};
