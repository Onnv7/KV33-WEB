import type { IndustryStatisticType } from '../../../../../../lib/features/industry/types/industry.types';
import { StatisticsIndustryField } from './statistics-industry-field';

export function StatisticsIndustryDetailTable({
  data,
  expandedFields,
  toggleField,
}: {
  data: IndustryStatisticType[];
  expandedFields: string[];
  toggleField: (fieldId: string) => void;
}) {
  return data.map((field) => (
    <StatisticsIndustryField
      key={field.id}
      field={field}
      viewMode="detail"
      isExpanded={expandedFields.includes(field.id)}
      toggleField={toggleField}
    />
  ));
}
