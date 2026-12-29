import { customSource, sourceCellText } from '../source-values';
import type { CustomValues, TableColumn } from '../types/table-column.types';
import { CustomValueView } from './custom-value';

export function SourceValueView({
  column,
  facilityColumns,
  facilityValues,
}: {
  column: TableColumn;
  facilityColumns: TableColumn[];
  facilityValues: CustomValues | null | undefined;
}) {
  const source = customSource(column, facilityColumns);
  if (source)
    return (
      <CustomValueView column={source} value={facilityValues?.[source.id]} />
    );
  return sourceCellText(column, facilityColumns, facilityValues) || '—';
}
