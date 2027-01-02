import type { HeaderFilters } from './facet.types';
import type { SumColumn } from '../sum-metrics';
import type { ColumnFacet, FacetFilters, FacetRows } from './facet.types';
import type { CatalogItem } from '@/features/catalog/types/catalog.types';
import type { FacilityStatusValue } from '@/features/facility/types/facility.types';
import type {
  CustomValueChanges,
  CustomValues,
} from '@/features/table-column/types/table-column.types';
import type { PenaltySaveBody, ReportPenalty } from './penalty.types';
import type { LastUpdate } from '@/shared/types/last-update';

export type FacilityChange = {
  label: string;
  reported: string;
  current: string;
};

type ReportFacility = {
  id: string;
  name: string;
  address: string | null;
  ward: string | null;
  pc07RecordCode: string | null;
  changes?: FacilityChange[];
};

type Officer = { officerId: string; officerName: string };

export type PendingReport = Officer & {
  id: string;
  facility: ReportFacility;
  type: CatalogItem;
  scheduledOn: string;
  postponed: boolean;
  canReport: boolean;
  facilityStatus: FacilityStatusValue | null;
  facilityValues: CustomValues | null;
};

export type ReportFields = {
  facilityStatus?: string;
  appendix2?: string | null;
  updateFacility?: boolean;
  insuranceRequired: boolean;
  note: string;
  penalty?: PenaltySaveBody;
  customValues: CustomValueChanges;
};

export type Report = PendingReport & {
  reportedOn: string;
  late: boolean;
  insuranceRequired: boolean | null;
  note: string | null;
  hasPenalty: boolean;
  penalty: ReportPenalty | null;
  canPenalize: boolean;
  canEdit: boolean;
  canDelete: boolean;
  lastUpdate?: LastUpdate;
  customValues?: CustomValues | null;
  sourceSnapshot?: CustomValues | null;
};

export type OfficerCounts = {
  sums: Record<string, number>;
  visits: number;
  late: number;
  postponed: number;
  pending: number;
};

export type InspectionTotals = {
  sums: Record<string, number>;
  visits: number;
  facilities: number;
};

export type ReportSummary = OfficerCounts & {
  facets: FacetRows<InspectionTotals>;
  columnFacets?: ColumnFacet<InspectionTotals>[];
  byDay: {
    day: string;
    visits: number;
    late: number;
    sums: Record<string, number>;
  }[];
  byType: (CatalogItem & { visits: number })[];
  insurance: { required: number; bought: number; missing: number } | null;
  sumColumns: SumColumn[];
  facilityStatuses: (FacilityStatusValue & { count: number })[];
  officers: (Officer & OfficerCounts)[];
};

export type DateRange = { from: string; to: string };
export type SummaryFilter = DateRange &
  FacetFilters &
  HeaderFilters & { officerId?: string };
export type PendingFilter = HeaderFilters & {
  officerId?: string;
  keyword?: string;
};
export type ScheduleState = 'pending' | 'postponed';
export type ScheduleFilter = SummaryFilter & { state: ScheduleState };
export type ReportFilter = SummaryFilter &
  PendingFilter & { onlyLate?: boolean; withoutPenalty?: boolean };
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
  nextChangeAt: string | null;
};
