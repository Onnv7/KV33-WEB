import type { HeaderFilters } from './facet.types';
import type { SumColumn } from '../sum-metrics';
import type { ColumnFacet, FacetFilters, FacetRows } from './facet.types';
import type { LastUpdate } from '@/shared/types/last-update';
import type {
  CustomValueChanges,
  CustomValues,
} from '@/features/table-column/types/table-column.types';
import type { DateRange, FacilityChange } from './report.types';

export type PenaltySaveBody = {
  customValues: CustomValueChanges;
};

export type ReportPenalty = {
  reportedOn: string;
  customValues?: CustomValues | null;
  sourceSnapshot?: CustomValues | null;
};

export type Penalty = {
  facilityValues: CustomValues | null;
  inspectionId: string;
  facility: {
    id: string;
    name: string;
    address: string | null;
    ward: string | null;
    pc07RecordCode: string | null;
    field: string | null;
    industry: string | null;
    changes?: FacilityChange[];
  };
  inspectionType: { id: string; name: string };
  officerId: string;
  officerName: string;
  inspectionReportedOn: string;
  penaltyReportedOn: string;
  canEdit: boolean;
  canDelete: boolean;
  lastUpdate?: LastUpdate;
  customValues?: CustomValues | null;
  sourceSnapshot?: CustomValues | null;
};

export type PenaltyTotals = {
  penalties: number;
  facilities: number;
  sums: Record<string, number>;
};

export type PenaltySumColumn = SumColumn;

export type PenaltySummary = PenaltyTotals & {
  sumColumns: PenaltySumColumn[];
  byDay: (PenaltyTotals & { day: string })[];
  facets: FacetRows<PenaltyTotals>;
  columnFacets?: ColumnFacet<PenaltyTotals>[];
};

export type PenaltySummaryFilter = DateRange &
  FacetFilters & { officerId?: string };
export type PenaltyFilter = PenaltySummaryFilter &
  HeaderFilters & { keyword?: string };
