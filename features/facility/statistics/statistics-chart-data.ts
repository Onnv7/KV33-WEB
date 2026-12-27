import type { FacilityStatisticsType } from '@/features/facility/types/facility.types';
import type { IndustryStatisticType } from '@/features/industry/types/industry.types';

export type TopOption = 5 | 10 | 20 | 999;

export type ChartItem = {
  label: string;
  value: number;
  color: string;
};

export const formatNumber = (value: number) =>
  new Intl.NumberFormat('vi-VN').format(value || 0);

export const getPercent = (value: number, total: number) =>
  total > 0 ? Math.round((value / total) * 100) : 0;

export function getFieldData(
  industryStats: IndustryStatisticType[],
  search: string,
  sortDesc: boolean,
  topOption: TopOption,
) {
  const filtered = [...industryStats]
    .map((item) => ({
      name: item.name,
      quantity: item.quantity ?? 0,
    }))
    .filter((item) => item.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortDesc) {
        return b.quantity - a.quantity || a.name.localeCompare(b.name, 'vi');
      }

      return a.quantity - b.quantity || a.name.localeCompare(b.name, 'vi');
    });

  return filtered.slice(0, topOption);
}

export function getTopIndustries(
  industryStats: IndustryStatisticType[],
  search: string,
  sortDesc: boolean,
  topOption: TopOption,
) {
  const industries = industryStats
    .flatMap((field) =>
      (field.industryList ?? []).map((industry) => ({
        ...industry,
        fieldName: field.name,
      })),
    )
    .sort((a, b) =>
      sortDesc ? b.quantity - a.quantity : a.quantity - b.quantity,
    )
    .filter(
      (item) =>
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.fieldName.toLowerCase().includes(search.toLowerCase()),
    )
    .slice(0, topOption);

  const maxQuantity = getMaxQuantity(industries);
  return industries.map((item) => ({
    ...item,
    barWidth: (item.quantity / maxQuantity) * 100,
  }));
}

export function getTotalIndustryFacilities(
  industryStats: IndustryStatisticType[],
) {
  return industryStats.reduce((sum, item) => sum + (item.quantity || 0), 0);
}

export function getMaxQuantity(items: { quantity: number }[]) {
  return Math.max(...items.map((item) => item.quantity), 1);
}

export function getItemTotal(items: ChartItem[]) {
  return items.reduce((sum, item) => sum + item.value, 0);
}

export function getDonutGradient(items: ChartItem[], total: number) {
  if (total <= 0) return '#e2e8f0 0% 100%';
  if (!total) return '#e2e8f0 0% 100%';

  let current = 0;

  return items
    .map((item) => {
      const start = current;
      current += (item.value / total) * 100;

      return `${item.color} ${start}% ${current}%`;
    })
    .join(', ');
}

export function getOverviewItems(
  totalFacilities: FacilityStatisticsType['totalFacilities'] | undefined,
) {
  return [
    {
      label: 'Đang hiệu lực',
      value: totalFacilities?.active ?? 0,
      color: '#16a34a',
    },
    {
      label: 'Cơ sở mới',
      value: totalFacilities?.new ?? 0,
      color: '#3b82f6',
    },
    {
      label: 'Đã kết thúc',
      value: totalFacilities?.ended ?? 0,
      color: '#f97316',
    },
  ];
}

export function getActivityItems(
  totalFacilities: FacilityStatisticsType['totalFacilities'] | undefined,
) {
  return [
    {
      label: 'Đang hiệu lực',
      value: totalFacilities?.active ?? 0,
      color: '#16a34a',
    },
    {
      label: 'Còn lại',
      value: Math.max(
        0,
        (totalFacilities?.total ?? 0) - (totalFacilities?.active ?? 0),
      ),
      color: '#e2e8f0',
    },
  ];
}
