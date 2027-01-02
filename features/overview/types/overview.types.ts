export type OverviewSchedule = {
  id: string;
  accountId: string;
  officerName: string;
  facilityName: string;
  address: string | null;
  inspectionDay: string;
  reported: boolean;
  reportedDay: string | null;
  postponed: boolean;
};

export type OverviewBatch = { id: string; name: string } | null;

export type OverviewAutomationRun = {
  type: string;
  status: string;
  at: string | null;
};

export type OfficerCounts = {
  managed: number;
  dueToday: number;
  overdue: number;
  upcoming7: number;
};

export type TrendPoint = { day: string; reported: number; penalties: number };

export type OfficerStatsRow = {
  accountId: string;
  name: string;
  managed: { active: number; new: number; ended: number };
  inspected: number;
  penalties: number;
  penaltyAmount: number;
};

export type OfficerStatsView = {
  from: string;
  to: string;
  batch: OverviewBatch;
  officers: OfficerStatsRow[];
};

export type OverviewProgress = {
  reported: number;
  pending: number;
  overdue: number;
};

export type OverviewDailyReport = {
  reported: number;
  due: number;
  figures: boolean;
  outreach: number;
  penalties: number;
};

export type OverviewOfficerRow = {
  accountId: string;
  name: string;
  managed: number;
  dueToday: number;
  reportedToday: number;
  overdue: number;
  figuresToday: boolean;
};

export type OverviewView = {
  today: string;
  batch: OverviewBatch;
  reportWindow: unknown;
  officer?: {
    counts: OfficerCounts;
    progress: OverviewProgress;
    schedules: OverviewSchedule[];
    dailyReport: OverviewDailyReport;
    trend: TrendPoint[];
  };
  team?: {
    officers: OverviewOfficerRow[];
    month: { inspected: number; penalties: number; outreach: number };
    trend: TrendPoint[];
  };
  admin?: { automation: OverviewAutomationRun[]; storage: unknown };
};
