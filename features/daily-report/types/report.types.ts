import type { InspectionType } from '@/features/inspection/types/inspection.types';
import type {
  FacilityStatus,
  OwnerType,
} from '@/shared/constants/enum.constant';
import type { LastUpdate } from '@/shared/types/last-update';

type ReportFacility = {
  id: string;
  name: string;
  address: string | null;
  ward: string | null;
  pc07RecordCode: string | null;
  ownerType: OwnerType | null;
  group: 1 | 2 | null;
};

type Officer = { officerId: string; officerName: string };

export type PendingReport = Officer & {
  id: string;
  facility: ReportFacility;
  type: InspectionType;
  scheduledOn: string;
  postponed: boolean;
  canReport: boolean;
};

export const coordinatingAgencyLabels = {
  CONSTRUCTION: 'Sở Xây dựng',
  INDUSTRY_AND_TRADE: 'Sở Công thương',
  NATURAL_RESOURCES: 'Sở Tài nguyên và Môi trường',
  AGRICULTURE: 'Sở Nông nghiệp và Môi trường',
  INDUSTRIAL_ZONES: 'BQL KCN, KCX',
  URBAN_INFRASTRUCTURE: 'Phòng Kinh tế hạ tầng đô thị',
} as const;

export type CoordinatingAgency = keyof typeof coordinatingAgencyLabels;

export type ReportFields = {
  inspectedOn: string;
  facilityStatus: FacilityStatus;
  insuranceRequired: boolean;
  hasInsurance: boolean;
  coordinatingAgency: CoordinatingAgency | null;
  guidelineCount: number;
  note: string;
};

export type Report = PendingReport & {
  inspectedOn: string | null;
  reportedOn: string;
  late: boolean;
  facilityStatus: FacilityStatus;
  insuranceRequired: boolean | null;
  hasInsurance: boolean | null;
  coordinatingAgency: CoordinatingAgency | null;
  guidelineCount: number | null;
  note: string | null;
  hasPenalty: boolean;
  canEdit: boolean;
  canDelete: boolean;
  lastUpdate?: LastUpdate;
};

export type OfficerCounts = {
  visits: number;
  late: number;
  guidelines: number;
  postponed: number;
  pending: number;
};

export type ReportSummary = OfficerCounts & {
  periodic: number;
  unscheduled: number;
  group1: number;
  group2: number;
  insuranceRequired: number;
  insuranceBought: number;
  insuranceMissing: number;
  byFacilityStatus: Partial<Record<FacilityStatus, number>>;
  byAgency: Partial<Record<CoordinatingAgency, number>>;
  officers: (Officer & OfficerCounts)[];
};

export type DateRange = { from: string; to: string };
export type SummaryFilter = DateRange & { officerId?: string };
export type PendingFilter = { officerId?: string; keyword?: string };
export type ReportFilter = SummaryFilter &
  PendingFilter & { onlyLate?: boolean };
export type Pagination = { page: number; pageSize: number };
export type ReportPage<T> = Pagination & {
  items: T[];
  totalItems: number;
  totalPages: number;
};

export type WindowTimes = { openTime: string; lockTime: string };
export type ReportWindow = WindowTimes & {
  isOpen: boolean;
  manual: boolean;
  nextChangeAt: string;
};
