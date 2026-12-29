import { useTableLayout } from '@/features/table-column/hooks/use-table-layout';
import { CustomValueView } from '@/features/table-column/components/custom-value';
import type { CustomValues } from '@/features/table-column/types/table-column.types';
import { facilityRoleColumn } from '../facility-column-rules';

export function FacilityRoleValues({
  values,
}: {
  values?: CustomValues | null;
}) {
  const layout = useTableLayout('facility');
  const columns = (['ownerType', 'appendix2', 'appendix'] as const).flatMap((role) => {
    const column = facilityRoleColumn(layout.data ?? [], role);
    return column ? [column] : [];
  });
  return (
    <div className="flex flex-wrap gap-2">
      {columns.map((column) => (
        <span key={column.id} className="text-muted-foreground text-xs">
          <span className="font-medium">{column.label}: </span>
          <CustomValueView column={column} value={values?.[column.id]} />
        </span>
      ))}
    </div>
  );
}
