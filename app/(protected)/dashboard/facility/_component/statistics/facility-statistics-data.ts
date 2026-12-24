import { Building2, ShieldCheck, Landmark, Layers, Users } from 'lucide-react';
import type { ElementType } from 'react';
import type { FacilityStatisticsType } from '@/lib/features/facility/types/facility.type';

type StatisticItem = {
  label: string;
  value: number;
};

export type StatisticGroup = {
  title: string;
  icon: ElementType;
  items: StatisticItem[];
};

export const formatNumber = (value: number) => value.toLocaleString('vi-VN');

export function getSummaryStatistics(data: FacilityStatisticsType) {
  return [
    {
      title: 'Tổng số cơ sở',
      value: data.totalFacilities.total,
      description: 'Cơ sở đang quản lý',
      icon: Building2,
    },
    {
      title: 'Đã nghiệm thu PCCC',
      value: data.fireSafetyApprovalStatistics.approvedAndAccepted,
      description: 'Đã thẩm duyệt và nghiệm thu',
      icon: ShieldCheck,
    },
    {
      title: 'Chủ thể tổ chức',
      value: data.ownerTypeStatistics.organization,
      description: `${formatNumber(data.ownerTypeStatistics.individual)} cá nhân`,
      icon: Landmark,
    },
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
        {
          label: 'Tổng số cơ sở',
          value: data.totalFacilities.total,
        },
        {
          label: 'Đang hiệu lực',
          value: data.totalFacilities.active,
        },
        {
          label: 'Cơ sở mới',
          value: data.totalFacilities.new,
        },
        {
          label: 'Đã kết thúc',
          value: data.totalFacilities.ended,
        },
      ],
    },
    {
      title: 'Phân loại cơ sở',
      icon: Layers,
      items: [
        {
          label: 'Phụ lục II - Nhóm 1',
          value: data.facilityAppendixStatistics.appendix2Group1,
        },
        {
          label: 'Phụ lục II - Nhóm 2',
          value: data.facilityAppendixStatistics.appendix2Group2,
        },
        {
          label: 'Phụ lục III',
          value: data.facilityAppendixStatistics.appendix3,
        },
        {
          label: 'Phụ lục VII',
          value: data.facilityAppendixStatistics.appendix4,
        },
      ],
    },
    {
      title: 'Tình hình thẩm duyệt và nghiệm thu PCCC',
      icon: ShieldCheck,
      items: [
        {
          label: 'Không thuộc diện thẩm duyệt',
          value: data.fireSafetyApprovalStatistics.notSubjectToApproval,
        },
        {
          label: 'Đã thẩm duyệt và nghiệm thu',
          value: data.fireSafetyApprovalStatistics.approvedAndAccepted,
        },
        {
          label: 'Đã thẩm duyệt, chưa nghiệm thu',
          value: data.fireSafetyApprovalStatistics.approvedNotAccepted,
        },
        {
          label: 'Chưa thẩm duyệt, chưa nghiệm thu',
          value: data.fireSafetyApprovalStatistics.notApprovedNotAccepted,
        },
      ],
    },

    {
      title: 'Phân loại chủ thể quản lý',
      icon: Users,
      items: [
        {
          label: 'Cá nhân',
          value: data.ownerTypeStatistics.individual,
        },
        {
          label: 'Tổ chức',
          value: data.ownerTypeStatistics.organization,
        },
      ],
    },
  ];
}
