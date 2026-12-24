import type { FacilityStatisticsType } from '@/lib/features/facility/types/facility.type';
import type { IndustryStatisticType } from '@/lib/features/industry/types/industry.types';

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

export function getAppendixItems(facilityStats: FacilityStatisticsType) {
  return [
    {
      label: 'Phụ lục II - Nhóm 1',
      value: facilityStats.facilityAppendixStatistics.appendix2Group1,
      color: '#2563eb',
    },
    {
      label: 'Phụ lục II - Nhóm 2',
      value: facilityStats.facilityAppendixStatistics.appendix2Group2,
      color: '#8b5cf6',
    },
    {
      label: 'Phụ lục III',
      value: facilityStats.facilityAppendixStatistics.appendix3,
      color: '#0d9488',
    },
    {
      label: 'Phụ lục VII',
      value: facilityStats.facilityAppendixStatistics.appendix4,
      color: '#f59e0b',
    },
  ];
}

export function getApprovalItems(facilityStats: FacilityStatisticsType) {
  return [
    {
      label: 'Không thuộc diện thẩm duyệt',
      value: facilityStats.fireSafetyApprovalStatistics.notSubjectToApproval,
      color: '#64748b',
    },
    {
      label: 'Đã thẩm duyệt, nghiệm thu',
      value: facilityStats.fireSafetyApprovalStatistics.approvedAndAccepted,
      color: '#16a34a',
    },
    {
      label: 'Đã thẩm duyệt, chưa nghiệm thu',
      value: facilityStats.fireSafetyApprovalStatistics.approvedNotAccepted,
      color: '#f59e0b',
    },
    {
      label: 'Chưa thẩm duyệt, chưa nghiệm thu',
      value: facilityStats.fireSafetyApprovalStatistics.notApprovedNotAccepted,
      color: '#ef4444',
    },
  ];
}

export function getOwnerItems(facilityStats: FacilityStatisticsType) {
  return [
    {
      label: 'Cá nhân',
      value: facilityStats.ownerTypeStatistics.individual,
      color: '#3b82f6',
    },
    {
      label: 'Tổ chức',
      value: facilityStats.ownerTypeStatistics.organization,
      color: '#8b5cf6',
    },
  ];
}
