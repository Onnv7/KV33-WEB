import type { ColumnFacet, FacetFilters, FacetRows } from './facet.types';
import type { LastUpdate } from '@/shared/types/last-update';
import type {
  FacilityStatus,
  OwnerType,
} from '@/shared/constants/enum.constant';
import type {
  CustomValueChanges,
  CustomValues,
} from '@/features/table-column/types/table-column.types';
import type { DateRange } from './report.types';

export type PenaltySaveBody = {
  customValues: CustomValueChanges;
};

export type ReportPenalty = {
  reportedOn: string;
  customValues?: CustomValues | null;
};

export type Penalty = {
  inspectionId: string;
  facility: {
    id: string;
    name: string;
    address: string | null;
    ward: string | null;
    pc07RecordCode: string | null;
    ownerType: OwnerType | null;
    appendices: string[];
    field: string | null;
    industry: string | null;
    status: FacilityStatus | null;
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
};

export type PenaltyTotals = {
  penalties: number;
  facilities: number;
  sums: Record<string, number>;
};

export type PenaltySumColumn = {
  id: string;
  label: string;
  type: 'INTEGER' | 'NUMBER' | 'MONEY';
};

export type PenaltySummary = PenaltyTotals & {
  sumColumns: PenaltySumColumn[];
  byDay: (PenaltyTotals & { day: string })[];
  facets: FacetRows<PenaltyTotals>;
  columnFacets?: ColumnFacet<PenaltyTotals>[];
};

export type PenaltySummaryFilter = DateRange &
  FacetFilters & { officerId?: string };
export type PenaltyFilter = PenaltySummaryFilter & { keyword?: string };
