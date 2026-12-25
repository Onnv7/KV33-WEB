import type {
  InspectionStatus,
  InspectionType,
} from '@/lib/features/inspection/inspection.types';

export const inspectionTypeLabels: Record<InspectionType, string> = {
  PERIODIC: 'Định kỳ',
  UNSCHEDULED: 'Đột xuất',
};

export const inspectionStatusLabels: Record<InspectionStatus, string> = {
  UPCOMING: 'Sắp tới',
  DUE_TODAY: 'Hôm nay',
  OVERDUE: 'Quá hạn',
  RESCHEDULED: 'Đã dời lịch',
  REPORTED: 'Đã báo cáo',
};

export const inspectionStatusBadgeClasses: Record<InspectionStatus, string> = {
  UPCOMING: 'bg-sky-500/10 text-sky-700',
  DUE_TODAY: 'bg-amber-500/10 text-amber-700',
  OVERDUE: 'bg-red-500/10 text-red-700',
  RESCHEDULED: 'bg-violet-500/10 text-violet-700',
  REPORTED: 'bg-emerald-500/10 text-emerald-700',
};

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
