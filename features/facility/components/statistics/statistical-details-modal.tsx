import type { ReactNode } from 'react';
import { ModalTabs } from '@/shared/ui/modal-tabs';
import type { FacilityStatisticsType } from '@/features/facility/types/facility.types';
import { StatisticFacilityTab } from './statistics-facility-tab';
import { StatisticsIndustryTab } from './statistics-industry-tab';
import { StatisticsChartTab } from './statistics-chart-tab';

export function FacilityStatisticalDetailsModal({
  batchId,
  accountId,
  open,
  onClose,
  data,
  header,
}: {
  batchId: string;
  accountId?: string;
  open: boolean;
  onClose: () => void;
  data: FacilityStatisticsType | null;
  header?: ReactNode;
}) {
  return (
    <ModalTabs
      open={open}
      onClose={onClose}
      title="Thống kê cơ sở"
      header={header}
      maxWidth="max-w-6xl"
      defaultTab="detail"
      tabs={[
        {
          key: 'detail',
          label: 'Thống kê chi tiết',
          content: data && <StatisticFacilityTab data={data} />,
        },
        {
          key: 'industry',
          label: 'Thống kê lĩnh vực',
          content: (
            <StatisticsIndustryTab batchId={batchId} accountId={accountId} />
          ),
        },
        {
          key: 'chart',
          label: 'Biểu đồ',
          content: (
            <StatisticsChartTab batchId={batchId} accountId={accountId} />
          ),
        },
      ]}
    />
  );
}
