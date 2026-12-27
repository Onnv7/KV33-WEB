import type { ReactNode } from 'react';
import {
  builtinTypeLabel,
  constraintLabels,
  requiredLabel,
  usageLabel,
} from '../column-summary';
import { columnPalette } from '../column-colors';
import { columnTypeInfo } from '../column-types';
import type {
  ColumnShade,
  ManagedTable,
  ManagedTableColumn,
} from '../types/table-column.types';
import { ColumnSwatch } from './column-color-picker';

export function ColumnTableHeader({
  layout,
  titles,
}: {
  layout: string;
  titles: string[];
}) {
  return (
    <div role="rowgroup">
      <div
        role="row"
        className={`${layout} text-muted-foreground bg-muted/60 border-border border-b py-2.5 text-xs font-semibold`}
      >
        <span role="columnheader">
          <span className="sr-only">Di chuyển</span>
        </span>
        {titles.map((title) => (
          <span key={title} role="columnheader">
            {title}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ColumnCell({
  children,
  muted = false,
}: {
  children: ReactNode;
  muted?: boolean;
}) {
  return (
    <div
      role="cell"
      className={`min-w-0 text-sm wrap-anywhere ${muted ? 'text-muted-foreground' : 'text-foreground'}`}
    >
      {children}
    </div>
  );
}

export function EmptyMark() {
  return <span className="opacity-40">—</span>;
}

export function NameCell({ column }: { column: ManagedTableColumn }) {
  return (
    <ColumnCell muted={column.hidden}>
      <span className="font-medium">{column.label}</span>
    </ColumnCell>
  );
}

export function ColorCell({ shade }: { shade?: ColumnShade }) {
  return (
    <ColumnCell>
      <span
        role="img"
        aria-label={shade ? columnPalette[shade].label : 'Không màu'}
        className="flex py-1.5"
      >
        <ColumnSwatch shade={shade} />
      </span>
    </ColumnCell>
  );
}

export function TypeCell({
  table,
  column,
  children,
}: {
  table: ManagedTable;
  column: ManagedTableColumn;
  children?: ReactNode;
}) {
  const info = column.type && columnTypeInfo[column.type];
  const Icon = info?.icon;
  return (
    <ColumnCell muted={column.hidden}>
      <span className="flex items-center gap-2">
        {Icon && (
          <Icon
            size={16}
            className="text-muted-foreground shrink-0"
            aria-hidden="true"
          />
        )}
        {info?.label ?? builtinTypeLabel(table, column)}
      </span>
      {children}
    </ColumnCell>
  );
}

export function RequiredCell({ column }: { column: ManagedTableColumn }) {
  const label = requiredLabel(column);
  return (
    <ColumnCell muted={column.hidden || !label.startsWith('Có')}>
      {label === '—' ? <EmptyMark /> : label}
    </ColumnCell>
  );
}

export function ConstraintCell({ column }: { column: ManagedTableColumn }) {
  const labels = constraintLabels(column);
  return (
    <ColumnCell muted={column.hidden || labels.length === 0}>
      {labels.join(', ') || <EmptyMark />}
    </ColumnCell>
  );
}

export function UsageCell({ column }: { column: ManagedTableColumn }) {
  const label = usageLabel(column);
  return <ColumnCell muted>{label === '—' ? <EmptyMark /> : label}</ColumnCell>;
}

export function VisibilityCell({ column }: { column: ManagedTableColumn }) {
  return (
    <ColumnCell muted={column.hidden}>
      {column.hidden ? 'Đang ẩn' : 'Hiện'}
    </ColumnCell>
  );
}
