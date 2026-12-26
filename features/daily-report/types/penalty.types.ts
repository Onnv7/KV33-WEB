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

export type PenaltyFigures = {
  shortcomingCount: number;
  violationCount: number;
  fineMillions: number;
};

export type PenaltyFields = PenaltyFigures & { violationDescription: string };

export type PenaltySaveBody = PenaltyFields & {
  customValues?: CustomValueChanges;
};

export type ReportPenalty = PenaltyFields & {
  reportedOn: string;
  customValues?: CustomValues | null;
};

export type Penalty = PenaltyFields & {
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

export type PenaltyTotals = PenaltyFigures & {
  penalties: number;
  facilities: number;
};

export type PenaltySummary = PenaltyTotals & {
  byDay: (PenaltyTotals & { day: string })[];
  facets: FacetRows<PenaltyTotals>;
  columnFacets?: ColumnFacet<PenaltyTotals>[];
};

export type PenaltySummaryFilter = DateRange &
  FacetFilters & { officerId?: string };
export type PenaltyFilter = PenaltySummaryFilter & { keyword?: string };
