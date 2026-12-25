import type { BadgeTone } from '@/shared/ui/badge';
import type { InspectionStatus } from './types/inspection.types';

export const inspectionStatusLabels: Record<InspectionStatus, string> = {
  UPCOMING: 'Sắp tới',
  DUE_TODAY: 'Hôm nay',
  OVERDUE: 'Quá hạn',
  RESCHEDULED: 'Đã dời lịch',
  REPORTED: 'Đã báo cáo',
};

export const inspectionStatusTones: Record<InspectionStatus, BadgeTone> = {
  UPCOMING: 'sky',
  DUE_TODAY: 'amber',
  OVERDUE: 'red',
  RESCHEDULED: 'violet',
  REPORTED: 'emerald',
};

export const lateBadgeTone: BadgeTone = 'amber';

export const postponedBadgeLabel = 'Đã dời lịch';
export const lateBadgeLabel = 'Báo bù';

export const inspectionStatusOptions: {
  value: InspectionStatus;
  label: string;
}[] = [
  { value: 'UPCOMING', label: inspectionStatusLabels.UPCOMING },
  { value: 'DUE_TODAY', label: inspectionStatusLabels.DUE_TODAY },
  { value: 'OVERDUE', label: inspectionStatusLabels.OVERDUE },
  { value: 'RESCHEDULED', label: inspectionStatusLabels.RESCHEDULED },
  { value: 'REPORTED', label: inspectionStatusLabels.REPORTED },
];
