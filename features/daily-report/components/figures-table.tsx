import { isNumeric } from '@/features/table-column/column-types';
import { CustomValueFields } from '@/features/table-column/components/custom-value-fields';
import { NumberInput } from '@/features/table-column/components/number-input';
import type { CustomDraft } from '@/features/table-column/custom-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import { formatNumber } from '@/shared/format-number';
import { inputClass } from '@/shared/ui/form-classes';
import type { ColumnTone } from '@/shared/ui/data-table/data-table.types';
import { LastUpdateInfo } from '@/shared/ui/last-update';
import { columnTotal, type FigureGridRow } from '../figures-grid';

export type FigureColumn = TableColumn & {
  group?: string;
  tone?: ColumnTone;
};

export const headerCell =
  'px-3 py-2 text-xs font-semibold tracking-wide uppercase whitespace-normal';
const headerTone = (tone?: ColumnTone) =>
  `${tone?.header ?? 'text-muted-foreground'} ${headerCell}`;
const bodyCell = 'px-2 py-1.5 align-middle';

export const generatedCell = 'bg-amber-200';

function headerGroups(columns: FigureColumn[]) {
  const groups: { name?: string; columns: FigureColumn[] }[] = [];
  for (const column of columns) {
    const last = groups.at(-1);
    if (column.group && last?.name === column.group) last.columns.push(column);
    else groups.push({ name: column.group, columns: [column] });
  }
  return groups;
}

export function FiguresTable({
  officerLabel,
  columns,
  rows,
  isAdmin,
  onDraft,
}: {
  officerLabel: string;
  columns: FigureColumn[];
  rows: FigureGridRow[];
  isAdmin: boolean;
  onDraft: (officerId: string, draft: CustomDraft) => void;
}) {
  const groups = headerGroups(columns);
  const depth = groups.some(({ name }) => name) ? 2 : 1;
  return (
    <table className="w-full border-collapse text-left text-sm">
      <thead className="bg-muted sticky top-0 z-10">
        <tr>
          <th rowSpan={depth} className={`${headerTone()} w-12 text-center`}>
            #
          </th>
          <th rowSpan={depth} className={`${headerTone()} w-44 text-center`}>
            {officerLabel}
          </th>
          {groups.map(({ name, columns: members }) =>
            name ? (
              <th
                key={members[0].id}
                colSpan={members.length}
                className={`${headerTone(members[0].tone)} border-border border-b text-center`}
              >
                {name}
              </th>
            ) : (
              <th
                key={members[0].id}
                rowSpan={depth}
                className={`${headerTone(members[0].tone)} min-w-36 text-center`}
              >
                {members[0].label}
              </th>
            ),
          )}
        </tr>
        {depth === 2 && (
          <tr>
            {columns
              .filter(({ group }) => group)
              .map((column) => (
                <th
                  key={column.id}
                  className={`${headerTone(column.tone)} min-w-36 text-center`}
                >
                  {column.label}
                </th>
              ))}
          </tr>
        )}
      </thead>
      <tbody className="divide-border divide-y">
        {rows.map((row, index) => (
          <tr
            key={row.officerId}
            className="hover:bg-muted/40 transition-colors"
          >
            <td
              className={`${bodyCell} text-muted-foreground text-center text-sm`}
            >
              {index + 1}
            </td>
            <td className={bodyCell}>
              <div className="text-center">{row.name}</div>
              {isAdmin && row.saved?.lastUpdate && (
                <div className="text-muted-foreground mt-0.5 text-xs">
                  <LastUpdateInfo value={row.saved.lastUpdate} inline />
                </div>
              )}
            </td>
            {columns.map((column) => (
              <td
                key={column.id}
                className={`${bodyCell} ${row.generatedKeys.includes(column.id) ? generatedCell : (column.tone?.cell ?? '')}`}
              >
                <FigureInput
                  generated={row.generatedKeys.includes(column.id)}
                  column={column}
                  label={`${column.label} của ${row.name || `dòng ${index + 1}`}`}
                  draft={row.draft}
                  disabled={!row.editable}
                  onChange={(draft) => onDraft(row.officerId, draft)}
                />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
      <tfoot className="bg-muted sticky bottom-0">
        <tr className="border-border border-t text-sm font-semibold">
          <td colSpan={2} className={`${bodyCell} py-2.5 text-center`}>
            Tổng cộng
          </td>
          {columns.map((column) => {
            const total = columnTotal(rows, column);
            return (
              <td
                key={column.id}
                className={`${bodyCell} px-4 text-center tabular-nums`}
              >
                {total === null ? '' : formatNumber(total)}
              </td>
            );
          })}
        </tr>
      </tfoot>
    </table>
  );
}

function FigureInput({
  column,
  label,
  draft,
  disabled,
  generated,
  onChange,
}: {
  generated: boolean;
  column: TableColumn;
  label: string;
  draft: CustomDraft;
  disabled: boolean;
  onChange: (draft: CustomDraft) => void;
}) {
  if (!isNumeric(column.type))
    return (
      <div className="[&_label[for]]:sr-only [&_legend]:sr-only [&>div]:grid-cols-1! [&>div>*]:col-span-1!">
        <CustomValueFields
          columns={[column]}
          draft={draft}
          disabled={disabled}
          onChange={(next) => onChange({ ...draft, ...next })}
        />
      </div>
    );
  const integer = column.type === 'INTEGER';
  const value = draft[column.id];
  return (
    <NumberInput
      aria-label={label}
      className={`${inputClass()} text-center tabular-nums ${generated ? 'bg-amber-100!' : ''}`}
      decimal={!integer && column.type !== 'MONEY'}
      disabled={disabled}
      value={typeof value === 'string' ? value : ''}
      onValueChange={(next) =>
        onChange({
          ...draft,
          [column.id]: integer ? next.replace('-', '') : next,
        })
      }
    />
  );
}
