import { memo, useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { ClipboardEvent, CSSProperties, KeyboardEvent } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { CircleAlert } from 'lucide-react';
import {
  facilityRecordStatusMap,
  facilityRecordStatusTones,
} from '@/shared/constants/enum.constant';
import { Badge } from '@/shared/ui/badge';
import DropList from '@/shared/ui/drop-list';
import { MultiSelect } from '@/shared/ui/multi-select';
import {
  choiceClass,
  inputClass,
  textareaClass,
} from '@/shared/ui/form-classes';
import type { FacilityInRowType } from '../../types/facility.types';
import { canPaste, cellError, pasteLines } from './quick-edit-drafts';
import { isShortMapsLink } from '@/features/table-column/location';
import { resolveShortMapsLink } from '@/features/table-column/short-maps-links';
import type {
  DraftTable,
  QuickEditColumn,
  RowDraft,
} from './quick-edit-drafts';

const rowHeight = 44;
const headerHeight = 40;

type EditCells = (
  rows: readonly FacilityInRowType[],
  column: QuickEditColumn,
  values: string[],
) => void;

type RowProps = {
  row: FacilityInRowType;
  index: number;
  columns: QuickEditColumn[];
  draft?: RowDraft;
  pickedField?: string;
  rowError?: string;
  disabled: boolean;
  onEdit: EditCells;
};

function QuickEditCell({
  row,
  column,
  draft,
  pickedField,
  disabled,
  onEdit,
}: Pick<RowProps, 'row' | 'draft' | 'pickedField' | 'disabled' | 'onEdit'> & {
  column: QuickEditColumn;
}) {
  const change = draft?.get(column.id);
  const raw =
    column.value?.(row, draft, pickedField) ?? change?.raw ?? column.read(row);
  const error = cellError(row, column, draft);
  const [pendingInput, setPendingInput] = useState<{
    raw: string;
    value: string;
  } | null>(null);
  const setValue = (value: string) => onEdit([row], column, [value]);
  const inputProps = {
    value: pendingInput?.raw === raw ? pendingInput.value : raw,
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      const value = event.target.value;
      setPendingInput({ raw, value });
      setValue(value);
    },
    onBlur: (
      event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      setPendingInput(null);
      const value = event.target.value;
      if (column.location && isShortMapsLink(value))
        void resolveShortMapsLink(value).then((location) => {
          if (location) setValue(location);
        });
    },
    onPasteCapture: () => setPendingInput(null),
  };
  const controlProps = {
    disabled,
    'aria-label': column.label,
    'aria-required': column.required || undefined,
    'aria-invalid': !!error || undefined,
    title: error,
  };
  const compactClass = 'h-8! px-2! text-xs!';
  const unavailable = column.unavailable?.(row, draft);
  if (unavailable)
    return (
      <span
        className="text-muted-foreground truncate italic"
        title={unavailable}
      >
        {unavailable}
      </span>
    );

  switch (column.editor) {
    case 'multi':
      return (
        <MultiSelect
          compact
          className="min-w-0 flex-1"
          disabled={disabled}
          aria-label={column.label}
          placeholder="Chưa chọn"
          value={raw.split(',').filter(Boolean)}
          options={column.options ?? []}
          onChange={(ids) => setValue(ids.join(','))}
        />
      );
    case 'select':
      return (
        <DropList
          compact
          className="min-w-0 flex-1"
          invalid={!!error}
          disabled={disabled}
          ariaLabel={column.label}
          value={raw}
          selectedLabel={
            raw === column.read(row) ? column.selectedLabel?.(row) : undefined
          }
          options={
            column.choices?.(row, draft, pickedField) ?? column.options ?? []
          }
          onChange={setValue}
        />
      );
    case 'checkbox':
      return (
        <input
          {...controlProps}
          type="checkbox"
          checked={raw === 'true'}
          className={choiceClass}
          onChange={(event) => setValue(String(event.target.checked))}
        />
      );
    case 'longText':
      return (
        <textarea
          {...controlProps}
          {...inputProps}
          rows={1}
          className={`${textareaClass(!!error)} ${compactClass} resize-none py-1.5!`}
        />
      );
    case 'text':
    case 'number':
    case 'date':
    case 'datetime-local':
    case 'time':
      return (
        <input
          {...controlProps}
          {...inputProps}
          type={column.editor === 'number' ? 'text' : column.editor}
          inputMode={column.editor === 'number' ? 'decimal' : undefined}
          step={
            column.editor === 'datetime-local' || column.editor === 'time'
              ? 1
              : undefined
          }
          className={`${inputClass(!!error)} ${compactClass}`}
        />
      );
    default:
      if (column.kind === 'status') {
        return (
          <Badge tone={facilityRecordStatusTones[row.facilityRecordStatus]}>
            {facilityRecordStatusMap[row.facilityRecordStatus] ??
              'Không xác định'}
          </Badge>
        );
      }
      return (
        <span className="truncate" title={raw}>
          {raw || '—'}
        </span>
      );
  }
}

const QuickEditRow = memo(function QuickEditRow({
  row,
  index,
  columns,
  draft,
  pickedField,
  rowError,
  disabled,
  onEdit,
}: RowProps) {
  return (
    <div
      role="row"
      aria-rowindex={index + 2}
      data-row={index}
      className="bg-card grid grid-cols-(--quick-edit-columns)"
      style={{ height: rowHeight }}
    >
      {columns.map((column, columnIndex) => {
        const cell = draft?.get(column.id);
        return (
          <div
            key={column.id}
            role="gridcell"
            data-column={columnIndex}
            title={cellError(row, column, draft)}
            className={`border-border flex min-w-0 items-center gap-1 border-r border-b px-2 text-xs ${
              columnIndex === 0 ? 'bg-card sticky left-0 z-10' : ''
            } ${rowError && columnIndex === 0 ? 'border-l-4 border-l-red-500' : ''} ${
              cell
                ? 'from-primary/5 to-primary/5 bg-linear-to-r [&_button]:bg-transparent! [&_input]:bg-transparent! [&_textarea]:bg-transparent!'
                : ''
            }`}
          >
            <QuickEditCell
              row={row}
              column={column}
              draft={draft}
              pickedField={pickedField}
              disabled={disabled}
              onEdit={onEdit}
            />
            {columnIndex === 0 && rowError && (
              <span
                title={rowError}
                className="shrink-0 text-red-600"
                role="img"
                aria-label={rowError}
              >
                <CircleAlert size={16} aria-hidden />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
});

type GridProps = {
  rows: FacilityInRowType[];
  columns: QuickEditColumn[];
  drafts: DraftTable;
  disabled: boolean;
  onEdit: EditCells;
};

function activeCell(target: EventTarget, container: HTMLElement) {
  if (!(target instanceof HTMLElement) || !container.contains(target)) return;
  const cell = target.closest<HTMLElement>('[data-column]');
  const row = cell?.closest<HTMLElement>('[data-row]');
  if (!cell || !row || target !== cell.querySelector('input, textarea, button'))
    return;
  return { row: Number(row.dataset.row), column: Number(cell.dataset.column) };
}

export function QuickEditGrid({
  rows,
  columns,
  drafts,
  disabled,
  onEdit,
}: GridProps) {
  'use no memo';

  const scrollRef = useRef<HTMLDivElement>(null);
  const [focusTarget, setFocusTarget] = useState<{
    row: number;
    column: number;
  } | null>(null);
  const focusedTarget = useRef<typeof focusTarget>(null);
  const getItemKey = useCallback((index: number) => rows[index].id, [rows]);

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowHeight,
    getItemKey,
    overscan: 10,
    scrollMargin: headerHeight,
    scrollPaddingStart: headerHeight,
  });
  const virtualRows = virtualizer.getVirtualItems();

  useLayoutEffect(() => {
    if (!focusTarget || focusedTarget.current === focusTarget) return;
    const { row, column } = focusTarget;
    const control = scrollRef.current?.querySelector<HTMLElement>(
      `[data-row="${row}"] [data-column="${column}"] :is(input, textarea, button)`,
    );
    if (control) {
      focusedTarget.current = focusTarget;
      if (column !== 0) {
        control
          .closest('[data-column]')
          ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
      control.focus({ preventScroll: true });
    }
  }, [focusTarget, virtualRows]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || event.nativeEvent.isComposing || event.defaultPrevented)
      return;
    if (event.key !== 'Enter' && event.key !== 'Tab') return;
    if (
      event.target instanceof HTMLElement &&
      event.target.getAttribute('aria-expanded') === 'true'
    )
      return;
    const cell = activeCell(event.target, event.currentTarget);
    if (!cell) return;

    const direction = event.shiftKey ? -1 : 1;
    let { row, column } = cell;
    if (event.key === 'Enter') {
      row += direction;
      event.preventDefault();
    } else {
      const editableIndices = columns.flatMap((item, index) =>
        item.editor ? [index] : [],
      );
      const next = editableIndices.indexOf(column) + direction;
      if (next < 0 || next >= editableIndices.length) row += direction;
      column =
        editableIndices[
          (next + editableIndices.length) % editableIndices.length
        ];
    }

    if (row < 0 || row >= rows.length) return;
    event.preventDefault();
    virtualizer.scrollToIndex(row);
    setFocusTarget({ row, column });
  };

  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const cell = activeCell(event.target, event.currentTarget);
    if (!cell) return;
    const column = columns[cell.column];
    if (!canPaste(column)) return;
    const values = pasteLines(
      event.clipboardData.getData('text/plain'),
      rows.length - cell.row,
    );
    if (!values.length) return;
    event.preventDefault();
    onEdit(rows.slice(cell.row, cell.row + values.length), column, values);
  };

  const first = virtualRows[0];
  const topPadding = first ? first.start - headerHeight : 0;
  const width = columns.reduce((sum, column) => sum + column.width, 0);

  return (
    <div
      ref={scrollRef}
      role="grid"
      aria-label="Bảng sửa nhanh cơ sở"
      aria-rowcount={rows.length + 1}
      aria-colcount={columns.length}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      className="border-border bg-card min-h-0 flex-1 overflow-auto rounded-xl border"
      style={{
        scrollPaddingTop: headerHeight,
        scrollPaddingLeft: columns[0]?.width,
      }}
    >
      <div
        style={
          {
            '--quick-edit-columns': columns
              .map(({ width }) => width + 'px')
              .join(' '),
            width,
          } as CSSProperties
        }
      >
        <div
          role="row"
          aria-rowindex={1}
          className="bg-muted sticky top-0 z-20 grid grid-cols-(--quick-edit-columns)"
          style={{ height: headerHeight }}
        >
          {columns.map((column, index) => (
            <div
              key={column.id}
              role="columnheader"
              className={`border-border flex items-center border-r border-b px-3 text-xs font-semibold ${index === 0 ? 'bg-muted sticky left-0 z-10' : ''}`}
            >
              {column.label}
            </div>
          ))}
        </div>
        <div
          style={{ height: virtualizer.getTotalSize(), paddingTop: topPadding }}
        >
          {virtualRows.map(({ index, key }) => {
            const row = rows[index];
            return (
              <QuickEditRow
                key={key}
                row={row}
                index={index}
                columns={columns}
                draft={drafts.rows.get(row.id)}
                pickedField={drafts.fields.get(row.id)}
                rowError={drafts.rowErrors.get(row.id)}
                disabled={disabled}
                onEdit={onEdit}
              />
            );
          })}
        </div>
      </div>
      {rows.length === 0 && (
        <p className="text-muted-foreground sticky left-0 p-4 text-sm">
          Không tìm thấy cơ sở phù hợp.
        </p>
      )}
    </div>
  );
}
