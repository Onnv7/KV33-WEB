import { facilityStatusMap } from '@/shared/constants/enum.constant';
import {
  coordinatingAgencyLabels,
  type CoordinatingAgency,
  type OfficerCounts,
  type ReportSummary,
} from './types/report.types';

export const officerCountLabels = {
  visits: 'Lượt kiểm tra',
  late: 'Báo bù',
  guidelines: 'Số hướng dẫn',
  postponed: 'Đã dời lịch',
  pending: 'Chưa báo cáo',
} satisfies Record<keyof OfficerCounts, string>;

export const officerCountKeys = Object.keys(
  officerCountLabels,
) as (keyof OfficerCounts)[];

export const totalLabels = {
  ...officerCountLabels,
  periodic: 'Định kỳ',
  unscheduled: 'Đột xuất',
  group1: 'Nhóm I',
  group2: 'Nhóm II',
  insuranceRequired: 'Thuộc diện mua bảo hiểm',
  insuranceBought: 'Đã mua bảo hiểm',
  insuranceMissing: 'Chưa mua bảo hiểm',
} satisfies Record<
  Exclude<keyof ReportSummary, 'byFacilityStatus' | 'byAgency' | 'officers'>,
  string
>;

export const totalKeys = Object.keys(
  totalLabels,
) as (keyof typeof totalLabels)[];

export function summaryBreakdowns(summary: ReportSummary) {
  return [
    {
      title: 'Trạng thái cơ sở',
      rows: Object.entries(facilityStatusMap).map(([key, label]) => ({
        label,
        value:
          summary.byFacilityStatus[key as keyof typeof facilityStatusMap] ?? 0,
      })),
    },
    {
      title: 'Cơ quan phối hợp',
      rows: Object.entries(coordinatingAgencyLabels).map(([key, label]) => ({
        label,
        value: summary.byAgency[key as CoordinatingAgency] ?? 0,
      })),
    },
  ];
}
