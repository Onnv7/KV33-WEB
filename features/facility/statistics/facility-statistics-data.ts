import { Building2, Layers } from 'lucide-react';
import type { ElementType } from 'react';
import type { FacilityStatisticsType } from '@/features/facility/types/facility.types';
import { formatNumber } from '@/shared/format-number';

type StatisticItem = {
  label: string;
  value: number;
};

export type StatisticGroup = {
  title: string;
  icon: ElementType;
  items: StatisticItem[];
};

export function getSummaryStatistics(data: FacilityStatisticsType) {
  return [
    {
      title: 'Tổng số cơ sở',
      value: data.totalFacilities.total,
      description: `${formatNumber(data.totalFacilities.active)} đang hoạt động`,
      icon: Building2,
    },
    ...data.columns.map((column) => ({
      title: column.label,
      value: Math.max(
        0,
        data.totalFacilities.total -
          (column.rows.find((row) => row.id === 'none')?.count ?? 0),
      ),
      description: column.rows
        .map((row) => `${row.name}: ${formatNumber(row.count)}`)
        .join(', '),
      icon: Layers,
    })),
  ];
}

export function getDetailedStatistics(
  data: FacilityStatisticsType,
): StatisticGroup[] {
  return [
    {
      title: 'Tình hình quản lý cơ sở',
      icon: Building2,
      items: [
        { label: 'Tổng số cơ sở', value: data.totalFacilities.total },
        { label: 'Đang hiệu lực', value: data.totalFacilities.active },
        { label: 'Cơ sở mới', value: data.totalFacilities.new },
        { label: 'Đã kết thúc', value: data.totalFacilities.ended },
      ],
    },
    ...data.columns.map((column) => ({
      title: column.label,
      icon: Layers,
      items: column.rows.map((row) => ({ label: row.name, value: row.count })),
    })),
  ];
}
