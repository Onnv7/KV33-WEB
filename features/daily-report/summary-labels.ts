import { inspectionTypeTone } from '@/features/inspection/inspection-type';
import {
  facilityStatusMap,
  facilityStatusTones,
} from '@/shared/constants/enum.constant';
import { type OfficerCounts, type ReportSummary } from './types/report.types';

export const officerCountLabels = {
  visits: 'Lượt kiểm tra',
  late: 'Báo cáo trễ hạn',
  guidelines: 'Số hướng dẫn',
  postponed: 'Đã dời lịch',
  pending: 'Chưa báo cáo',
} satisfies Record<keyof OfficerCounts, string>;

export const officerCountKeys = Object.keys(
  officerCountLabels,
) as (keyof OfficerCounts)[];

export const totalLabels = {
  ...officerCountLabels,
  group1: 'Nhóm I',
  group2: 'Nhóm II',
  insuranceRequired: 'Thuộc diện mua bảo hiểm',
  insuranceBought: 'Đã mua bảo hiểm',
  insuranceMissing: 'Chưa mua bảo hiểm',
} satisfies Record<
  Exclude<
    keyof ReportSummary,
    | 'facets'
    | 'columnFacets'
    | 'byFacilityStatus'
    | 'byAgency'
    | 'byType'
    | 'byDay'
    | 'officers'
  >,
  string
>;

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
    {
      title: 'Cơ quan phối hợp',
      rows: summary.byAgency.map(({ id, name, visits }) => ({
        id,
        label: name,
        value: visits,
        tone: undefined,
      })),
    },
  ];
}
