import type { IndustryStatisticType } from '@/features/industry/types/industry.types';
import { StatisticsIndustryField } from './statistics-industry-field';

export function StatisticsIndustryOverviewTable({
  data,
}: {
  data: IndustryStatisticType[];
}) {
  return data.map((field) => (
    <StatisticsIndustryField key={field.id} field={field} viewMode="overview" />
  ));
}
