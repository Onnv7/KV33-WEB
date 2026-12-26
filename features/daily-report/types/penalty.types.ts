import type { LastUpdate } from '@/shared/types/last-update';
import type { OwnerType } from '@/shared/constants/enum.constant';
import type { DateRange } from './report.types';

export type PenaltyFields = {
  shortcomingCount: number;
  violationCount: number;
  fineMillions: number;
};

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
  };
  officerId: string;
  officerName: string;
  inspectionReportedOn: string;
  penaltyReportedOn: string;
  canEdit: boolean;
  canDelete: boolean;
  lastUpdate?: LastUpdate;
};

export type PenaltyTotals = PenaltyFields & { penalties: number };

export type PenaltySummary = PenaltyTotals & {
  facilities: number;
  byDay: (PenaltyTotals & { day: string })[];
  byOwnerType: (PenaltyTotals & { ownerType: OwnerType | null })[];
  officers: (PenaltyTotals & { officerId: string; officerName: string })[];
};

export type PenaltySummaryFilter = DateRange & { officerId?: string };
export type PenaltyFilter = PenaltySummaryFilter & { keyword?: string };
