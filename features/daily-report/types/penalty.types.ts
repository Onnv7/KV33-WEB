import type { LastUpdate } from '@/shared/types/last-update';
import type { OwnerType } from '@/shared/constants/enum.constant';
import type { DateRange } from './report.types';

export type PenaltyFigures = {
  shortcomingCount: number;
  violationCount: number;
  fineMillions: number;
};

export type PenaltyFields = PenaltyFigures & { violationDescription: string };

export type FacilityGroup = 1 | 2 | null;

export type ReportPenalty = PenaltyFields & { reportedOn: string };

export type Penalty = PenaltyFields & {
  inspectionId: string;
  facility: {
    id: string;
    name: string;
    address: string | null;
    ward: string | null;
    pc07RecordCode: string | null;
    ownerType: OwnerType | null;
    group: FacilityGroup;
  };
  inspectionType: { id: string; name: string };
  officerId: string;
  officerName: string;
  inspectionReportedOn: string;
  penaltyReportedOn: string;
  canEdit: boolean;
  canDelete: boolean;
  lastUpdate?: LastUpdate;
};

export type PenaltyTotals = PenaltyFigures & {
  penalties: number;
  facilities: number;
};

export type PenaltySummary = PenaltyTotals & {
  byDay: (PenaltyTotals & { day: string })[];
  byGroup: (PenaltyTotals & { group: FacilityGroup })[];
  byType: (PenaltyTotals & { id: string; name: string })[];
  byOwnerType: (PenaltyTotals & { ownerType: OwnerType | null })[];
  officers: (PenaltyTotals & { officerId: string; officerName: string })[];
};

export type PenaltySummaryFilter = DateRange & { officerId?: string };
export type PenaltyFilter = PenaltySummaryFilter & {
  keyword?: string;
  group?: '1' | '2' | 'none';
  ownerType?: OwnerType | 'none';
  typeId?: string;
};
