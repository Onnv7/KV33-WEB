import { inspectionTypeTone } from '@/features/inspection/inspection-type';
import {
  facilityStatusMap,
  facilityStatusTones,
} from '@/shared/constants/enum.constant';
import { type OfficerCounts, type ReportSummary } from './types/report.types';

export const insuranceLabels = {
  required: 'Thuộc diện mua bảo hiểm',
  bought: 'Đã mua bảo hiểm',
  missing: 'Chưa mua bảo hiểm',
};

export const officerCountLabels = {
  visits: 'Lượt kiểm tra',
  late: 'Báo cáo trễ hạn',
  postponed: 'Đã dời lịch',
  pending: 'Chưa báo cáo',
} satisfies Record<Exclude<keyof OfficerCounts, 'sums'>, string>;

export const officerCountKeys = Object.keys(
  officerCountLabels,
) as (keyof typeof officerCountLabels)[];

export const totalLabels = {
  ...officerCountLabels,
  group1: 'Nhóm I',
  group2: 'Nhóm II',
};

export const totalKeys = Object.keys(
  totalLabels,
) as (keyof typeof totalLabels)[];

export function summaryBreakdowns(summary: ReportSummary) {
  return [
    {
      title: 'Loại kiểm tra',
      rows: summary.byType.map(({ id, name, visits }) => ({
        id,
        label: name,
        value: visits,
        tone: inspectionTypeTone(id),
      })),
    },
    {
      title: 'Trạng thái cơ sở',
      rows: (
        Object.keys(facilityStatusMap) as (keyof typeof facilityStatusMap)[]
      ).map((id) => ({
        id,
        label: facilityStatusMap[id],
        tone: facilityStatusTones[id],
        value: summary.byFacilityStatus[id] ?? 0,
      })),
    },
    ...(summary.columnFacets ?? []).map((column) => ({
      title: column.label,
      rows: column.rows.map(({ id, name, visits }) => ({
        id,
        label: name,
        value: visits,
        tone: undefined,
      })),
    })),
  ];
}
