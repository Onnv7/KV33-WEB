import { totalLabels } from './summary-labels';
import type { ReportSummary } from './types/report.types';

export const chartColors = {
  blue: '#257de0',
  orange: '#f47230',
  rest: '#cbd5e1',
} as const;

export type ChartPart = { label: string; value: number; color: string };
export type ChartBar = { id: string; label: string; parts: ChartPart[] };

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
      'group',
      'Nhóm cơ sở',
      data.visits,
      [totalLabels.group1, data.group1],
      [totalLabels.group2, data.group2],
      'Không thuộc nhóm',
    ),
    ...(data.insurance
      ? [
          split(
            'insurance',
            'Cơ sở thuộc diện mua bảo hiểm',
            data.insurance.required,
            ['Đã mua', data.insurance.bought],
            ['Chưa mua', data.insurance.missing],
            'Khác',
          ),
        ]
      : []),
  ];
}

export function percent(value: number, total: number) {
  return ((total === 0 ? 0 : value / total) * 100).toLocaleString('vi-VN', {
    maximumFractionDigits: 1,
  });
}
