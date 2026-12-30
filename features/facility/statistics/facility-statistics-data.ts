import { Building2, Layers } from 'lucide-react';
import type { ElementType } from 'react';
import type { FacilityStatisticsType } from '@/features/facility/types/facility.types';

type StatisticItem = {
  label: string;
  value: number;
};

export type StatisticGroup = {
  title: string;
  icon: ElementType;
  items: StatisticItem[];
};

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
