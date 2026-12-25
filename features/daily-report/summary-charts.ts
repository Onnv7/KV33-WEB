import { summaryBreakdowns, totalLabels } from './summary-labels';
import type { ReportSummary } from './types/report.types';

export const chartColors = {
  blue: '#257de0',
  orange: '#f47230',
  rest: '#cbd5e1',
} as const;

export type ChartPart = { label: string; value: number; color: string };
export type ChartBar = { id: string; label: string; parts: ChartPart[] };

const facilityStatusColors: Record<string, string> = {
  ACTIVE: '#00b894',
  TEMPORARILY_SUSPENDED: '#f2a600',
  INACTIVE: '#ec4647',
  DISSOLVED: '#64748b',
};

function split(
  id: string,
  label: string,
  total: number,
  first: [string, number],
  second: [string, number],
  restLabel: string,
): ChartBar {
  const rest = Math.max(0, total - first[1] - second[1]);
  const parts: ChartPart[] = [
    { label: first[0], value: first[1], color: chartColors.blue },
    { label: second[0], value: second[1], color: chartColors.orange },
  ];
  if (rest > 0)
    parts.push({ label: restLabel, value: rest, color: chartColors.rest });
  return { id, label, parts };
}

export function compositionBars(data: ReportSummary): ChartBar[] {
  return [
    split(
      'type',
      'Loại kiểm tra',
      data.visits,
      [totalLabels.periodic, data.periodic],
      [totalLabels.unscheduled, data.unscheduled],
      'Khác',
    ),
    split(
      'group',
      'Nhóm cơ sở',
      data.visits,
      [totalLabels.group1, data.group1],
      [totalLabels.group2, data.group2],
      'Không thuộc nhóm',
    ),
    split(
      'insurance',
      'Cơ sở thuộc diện mua bảo hiểm',
      data.insuranceRequired,
      ['Đã mua', data.insuranceBought],
      ['Chưa mua', data.insuranceMissing],
      'Khác',
    ),
  ];
}

export function breakdownBars(data: ReportSummary) {
  return summaryBreakdowns(data).map(({ title, rows }) => ({
    title,
    bars: rows.map(({ id, label, value }) => ({
      id,
      label,
      parts: [
        {
          label: 'Lượt kiểm tra',
          value,
          color: facilityStatusColors[id] ?? chartColors.blue,
        },
      ],
    })),
  }));
}

export function officerBars(data: ReportSummary): ChartBar[] {
  return [...data.officers]
    .sort((a, b) => b.visits - a.visits)
    .map(({ officerId, officerName, visits, late }) => ({
      id: officerId,
      label: officerName,
      parts: [
        {
          label: 'Đúng hạn',
          value: visits - late,
          color: chartColors.blue,
        },
        { label: totalLabels.late, value: late, color: chartColors.orange },
      ],
    }));
}

export function barTotal({ parts }: ChartBar) {
  return parts.reduce((total, { value }) => total + value, 0);
}

export function percent(value: number, total: number) {
  return total === 0 ? 0 : Math.round((value / total) * 100);
}
