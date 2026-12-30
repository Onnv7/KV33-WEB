import type {
  CustomValueChanges,
  CustomValues,
} from '@/features/table-column/types/table-column.types';
import type { LastUpdate } from '@/shared/types/last-update';
import type { HeaderFilters } from './facet.types';
import type { ColumnFacet } from './facet.types';
import type { SumColumn } from '../sum-metrics';
import type { DateRange } from './report.types';

export type Outreach = {
  id: string;
  facilityValues: CustomValues | null;
  day: string;
  officerId: string | null;
  officerName: string | null;
  facilityId: string | null;
  organisationName: string;
  ward: string | null;
  customValues: CustomValues | null;
  createdAt: string;
  updatedAt: string;
  canEdit: boolean;
  canDelete: boolean;
  lastUpdate?: LastUpdate;
};

export type OutreachSaveBody = {
  day: string;
  officerId?: string;
  facilityId?: string | null;
  organisationName?: string;
  ward?: string | null;
  customValues?: CustomValueChanges;
};

export type OutreachFilter = DateRange &
  HeaderFilters & {
    ward?: string;
    [column: `column:${string}`]: string | undefined;
    officerId?: string;
    search?: string;
  };

export type OutreachTotals = {
  rows: number;
  facilities: number;
  sums: Record<string, number>;
};

export type OutreachSummary = {
  totals: OutreachTotals;
  byOfficer: (OutreachTotals & {
    officerId: string | null;
    officerName: string | null;
  })[];
  byWard: (OutreachTotals & { ward: string | null })[];
  byDay: (OutreachTotals & { day: string })[];
  sumColumns: SumColumn[];
  columnFacets: ColumnFacet<OutreachTotals>[];
};
