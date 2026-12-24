import type { InspectionStatus, InspectionType } from '@/api/inspection.api';

export const inspectionTypeLabels: Record<InspectionType, string> = {
  PERIODIC: 'Định kỳ',
  UNSCHEDULED: 'Đột xuất',
};

export const inspectionStatusLabels: Record<InspectionStatus, string> = {
  UPCOMING: 'Sắp đến',
  DUE_TODAY: 'Hôm nay',
  OVERDUE: 'Quá hạn',
  RESCHEDULED: 'Đã đổi lịch',
  REPORTED: 'Đã báo cáo',
};
