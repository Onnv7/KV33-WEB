import type { SumColumn } from '../sum-metrics';
import type { ColumnFacet, FacetFilters, FacetRows } from './facet.types';
import type { CatalogItem } from '@/features/catalog/types/catalog.types';
import type {
  FacilityStatus,
  OwnerType,
} from '@/shared/constants/enum.constant';
import type {
  CustomValueChanges,
  CustomValues,
} from '@/features/table-column/types/table-column.types';
import type { PenaltySaveBody, ReportPenalty } from './penalty.types';
import type { LastUpdate } from '@/shared/types/last-update';

type ReportFacility = {
  id: string;
  name: string;
  address: string | null;
  ward: string | null;
  pc07RecordCode: string | null;
  ownerType: OwnerType | null;
  group: 1 | 2 | null;
  inAppendix7: boolean;
  appendices?: string[];
};

type Officer = { officerId: string; officerName: string };

export type PendingReport = Officer & {
  id: string;
  facility: ReportFacility;
  type: CatalogItem;
  scheduledOn: string;
  postponed: boolean;
  canReport: boolean;
};

export type ReportFields = {
  facilityStatus: FacilityStatus;
  insuranceRequired: boolean;
  note: string;
  penalty?: PenaltySaveBody;
  customValues: CustomValueChanges;
};

export type Report = PendingReport & {
  reportedOn: string;
  late: boolean;
  facilityStatus: FacilityStatus;
  insuranceRequired: boolean | null;
  note: string | null;
  hasPenalty: boolean;
  penalty: ReportPenalty | null;
  canPenalize: boolean;
  canEdit: boolean;
  canDelete: boolean;
  lastUpdate?: LastUpdate;
  customValues?: CustomValues | null;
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
  group1: number;
  group2: number;
  insurance: { required: number; bought: number; missing: number } | null;
  sumColumns: SumColumn[];
  byFacilityStatus: Partial<Record<FacilityStatus, number>>;
  officers: (Officer & OfficerCounts)[];
};

export type DateRange = { from: string; to: string };
export type SummaryFilter = DateRange & FacetFilters & { officerId?: string };
export type PendingFilter = { officerId?: string; keyword?: string };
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
  nextChangeAt: string;
};
