import { customValueText } from '../custom-values';
import { customSource, sourceCellText } from '../source-values';
import type { CustomValues, TableColumn } from '../types/table-column.types';
import { CustomValueView } from './custom-value';

export function SourceValueView({
  column,
  facilityColumns,
  facilityValues,
  snapshot,
}: {
  column: TableColumn;
  facilityColumns: TableColumn[];
  facilityValues: CustomValues | null | undefined;
  snapshot?: CustomValues | null;
}) {
  const source = customSource(column, facilityColumns);
  const current = source ? (
    <CustomValueView column={source} value={facilityValues?.[source.id]} />
  ) : (
    sourceCellText(column, facilityColumns, facilityValues) || '—'
  );
  const key = column.sourceKey;
  if (!snapshot || !key || !Object.hasOwn(snapshot, key)) return current;
  const text = (values: CustomValues | null | undefined) =>
    source
      ? customValueText(source, values?.[source.id] ?? undefined)
      : String(sourceCellText(column, facilityColumns, values));
  const previous = text(snapshot);
  if (previous === text(facilityValues)) return current;
  return (
    <>
      {current}
      <span className="text-muted-foreground block text-xs font-normal">
        Lúc báo cáo: {previous || '—'}
      </span>
    </>
  );
}
