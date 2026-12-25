import type { BadgeTone } from '@/shared/ui/badge';
import type {
  InspectionStatus,
  InspectionType,
} from './types/inspection.types';

export const inspectionTypeLabels: Record<InspectionType, string> = {
  PERIODIC: 'Định kỳ',
  UNSCHEDULED: 'Đột xuất',
};

export const inspectionTypeTones: Record<InspectionType, BadgeTone> = {
  PERIODIC: 'sky',
  UNSCHEDULED: 'violet',
};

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

export const inspectionTypeOptions: { value: InspectionType; label: string }[] =
  [
    { value: 'PERIODIC', label: inspectionTypeLabels.PERIODIC },
    { value: 'UNSCHEDULED', label: inspectionTypeLabels.UNSCHEDULED },
  ];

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

export function isInspectionType(value: string): value is InspectionType {
  return value === 'PERIODIC' || value === 'UNSCHEDULED';
}
