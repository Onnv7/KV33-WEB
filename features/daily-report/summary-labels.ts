import { inspectionTypeTone } from '@/features/inspection/inspection-type';
import { facilityStatusTone } from '@/shared/constants/enum.constant';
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
};

export const totalKeys = Object.keys(
  totalLabels,
) as (keyof typeof totalLabels)[];

export function summaryBreakdowns(
  summary: ReportSummary,
  statusColumnId?: string,
) {
  const statuses = summary.facilityStatuses;
  const columnFacets = (summary.columnFacets ?? []).filter(
    (column) => !statuses.length || column.id !== statusColumnId,
  );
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
    ...(statuses.length
      ? [
          {
            title: 'Trạng thái cơ sở',
            rows: statuses.map(({ id, label, count }) => ({
              id,
              label,
              tone: facilityStatusTone(id),
              value: count,
            })),
          },
        ]
      : []),
    ...columnFacets.map((column) => ({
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
