import type { LastUpdate } from '@/shared/types/last-update';
import type { FacilityStatus } from '@/shared/constants/enum.constant';

export type InspectionType = 'PERIODIC' | 'UNSCHEDULED';

export type InspectionStatus =
  'UPCOMING' | 'DUE_TODAY' | 'OVERDUE' | 'RESCHEDULED' | 'REPORTED';

export type RegistrationBatch = {
  id: string;
  name: string;
};

export type InspectionOfficer = {
  id: string;
  fullName: string;
};

export type InspectionFacility = {
  id: string;
  name: string;
  pc07RecordCode: string | null;
  streetName?: string;
  neighborhood?: string;
  ward?: string;
};

export type InspectionSchedule = {
  id: string;
  accountId: string;
  officerName: string;
  postponed: boolean;
  late: boolean;
  canEdit: boolean;
  canDelete: boolean;
  facility: InspectionFacility;
  type: InspectionType;
  registrationNote: string | null;
  inspectionDay: string | null;
  inspectionStatus: InspectionStatus;
  lastUpdate?: LastUpdate;
  result: {
    inspectedOn: string | null;
    facilityStatus: FacilityStatus;
    hasInsurance: boolean;
    guidelineCount: number;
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
};

export type InspectionCounters = {
  registered: number;
  reported: number;
  overdue: number;
  rescheduled: number;
  late: number;
};

export type InspectionOfficerStatistics = InspectionCounters & {
  accountId: string;
  officerName: string;
};

export type InspectionStatistics = {
  total: InspectionCounters;
  officers: InspectionOfficerStatistics[];
};

export type RegisterInspectionItem = {
  facilityId: string;
  date: string;
  note: string;
};

export type RegisterInspectionPayload = {
  type: InspectionType;
  accountId?: string;
  inspectionRegisterList: RegisterInspectionItem[];
};

export type UpdateInspectionPayload = {
  accountId?: string;
  facilityId?: string;
  date?: string;
  type?: InspectionType;
  note?: string;
};

export type ImportEntry = {
  facilityId: string;
  date: string;
  type: InspectionType;
  note?: string;
};

export type ImportResult = {
  created: number;
  errors: {
    index: number;
    reason:
      | 'unmanaged'
      | 'facility-unavailable'
      | 'duplicate'
      | 'invalid-date'
      | 'officer-unavailable';
  }[];
};
