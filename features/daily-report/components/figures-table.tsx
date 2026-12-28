import { X } from 'lucide-react';
import { isNumeric } from '@/features/table-column/column-types';
import { CustomValueFields } from '@/features/table-column/components/custom-value-fields';
import type { CustomDraft } from '@/features/table-column/custom-values';
import type { TableColumn } from '@/features/table-column/types/table-column.types';
import { formatNumber } from '@/shared/format-number';
import { inputClass } from '@/shared/ui/form-classes';
import type { ColumnTone } from '@/shared/ui/data-table/data-table.types';
import { LastUpdateInfo } from '@/shared/ui/last-update';
import { columnTotal, type FigureGridRow } from '../figures-grid';
import type { FigureOfficer } from '../types/figures.types';

export type FigureColumn = TableColumn & {
  group?: string;
  tone?: ColumnTone;
};

export const headerCell =
  'px-3 py-2 text-xs font-semibold tracking-wide uppercase whitespace-normal';
const headerTone = (tone?: ColumnTone) =>
  `${tone?.header ?? 'text-muted-foreground'} ${headerCell}`;
const bodyCell = 'px-2 py-1.5 align-middle';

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
  officers,
  isAdmin,
  onOfficer,
  onDraft,
  onRemove,
}: {
  officerLabel: string;
  columns: FigureColumn[];
  rows: FigureGridRow[];
  officers: FigureOfficer[];
  isAdmin: boolean;
  onOfficer: (key: string, officerId: string) => void;
  onDraft: (key: string, draft: CustomDraft) => void;
  onRemove: (key: string) => void;
}) {
  const visible = rows.filter(({ removed }) => !removed);
  const used = new Set(visible.map(({ officerId }) => officerId));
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
          <th rowSpan={depth} className={`${headerTone()} w-12`}>
            <span className="sr-only">Xóa dòng</span>
          </th>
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
        {visible.map((row, index) => {
          const name =
            officers.find(({ id }) => id === row.officerId)?.name ??
            row.saved?.officerName ??
            '';
          return (
            <tr key={row.key} className="hover:bg-muted/40 transition-colors">
              <td
                className={`${bodyCell} text-muted-foreground text-center text-sm`}
              >
                {index + 1}
              </td>
              <td className={bodyCell}>
                <select
                  aria-label={`${officerLabel} dòng ${index + 1}`}
                  className={`${inputClass()} text-center [text-align-last:center]`}
                  disabled={!isAdmin || !row.editable}
                  value={row.officerId}
                  onChange={(event) => onOfficer(row.key, event.target.value)}
                >
                  {!row.officerId && <option value="">Chọn cán bộ</option>}
                  {row.officerId &&
                    !officers.some(({ id }) => id === row.officerId) && (
                      <option value={row.officerId}>{name}</option>
                    )}
                  {officers.map((officer) => (
                    <option
                      key={officer.id}
                      value={officer.id}
                      disabled={
                        officer.id !== row.officerId && used.has(officer.id)
                      }
                    >
                      {officer.name}
                    </option>
                  ))}
                </select>
                {isAdmin && row.saved?.lastUpdate && (
                  <div className="text-muted-foreground mt-0.5 text-xs">
                    <LastUpdateInfo value={row.saved.lastUpdate} inline />
                  </div>
                )}
              </td>
              {columns.map((column) => (
                <td
                  key={column.id}
                  className={`${bodyCell} ${column.tone?.cell ?? ''}`}
                >
                  <FigureInput
                    column={column}
                    label={`${column.label} của ${name || `dòng ${index + 1}`}`}
                    draft={row.draft}
                    disabled={!row.editable}
                    onChange={(draft) => onDraft(row.key, draft)}
                  />
                </td>
              ))}
              <td className={`${bodyCell} text-center`}>
                {row.removable && (
                  <button
                    type="button"
                    aria-label={`Xóa dòng ${index + 1}`}
                    className="text-muted-foreground hover:text-destructive hover:bg-muted inline-flex size-8 items-center justify-center rounded-md"
                    onClick={() => onRemove(row.key)}
                  >
                    <X size={16} aria-hidden />
                  </button>
                )}
              </td>
            </tr>
          );
        })}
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
          <td className={bodyCell} />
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
  onChange,
}: {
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
    <input
      aria-label={label}
      className={`${inputClass()} text-center tabular-nums`}
      inputMode={integer ? 'numeric' : 'decimal'}
      min={0}
      disabled={disabled}
      value={typeof value === 'string' ? value : ''}
      onChange={(event) =>
        onChange({
          ...draft,
          [column.id]: integer
            ? event.target.value.replace(/\D/g, '')
            : event.target.value,
        })
      }
    />
  );
}
