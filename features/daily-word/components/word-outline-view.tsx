import { Fragment, useState, type RefObject } from 'react';
import {
  LoadError,
  filterPanel,
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import type {
  DailyWordConfig,
  OutlineSegment,
  OutlineTable,
  TextEdit,
} from '../types/daily-word.types';
import type { useWordOutline } from '../use-word-outline';
import { countGeneratedRows, type WordSelection } from '../word-designer-data';
import type { TextDrafts } from '../word-text-drafts';
import { EditableText } from './editable-text';
import { WordInput } from './word-fields';

const selectedRing = 'ring-primary ring-2 ring-inset';
const missingStyle =
  'border-warning border-dashed bg-amber-500/10 text-amber-900';

type DocumentSelection = {
  config: DailyWordConfig;
  selection: WordSelection | null;
  onSelect: (selection: WordSelection) => void;
  showCodes: boolean;
  textDrafts: TextDrafts | null;
  onTextChange: (edit: TextEdit) => void;
};

function DocumentSegments({
  segments,
  config,
  selection,
  onSelect,
  showCodes,
}: DocumentSelection & { segments: OutlineSegment[] }) {
  return segments.map((segment, index) => {
    if ('text' in segment)
      return <Fragment key={index}>{segment.text}</Fragment>;

    const { key, value } = segment;
    const configured = Object.hasOwn(config.placeholders, key);
    const selected = selection?.kind === 'key' && selection.name === key;
    const code = `{{${key}}}`;

    return (
      <button
        key={index}
        type="button"
        data-word-key={key}
        title={code}
        aria-pressed={selected}
        aria-label={`${code}: ${configured ? value || 'Trống' : 'chưa thiết lập'}`}
        className={`mx-0.5 inline max-w-full rounded-md border px-1.5 align-baseline text-xs font-medium wrap-anywhere whitespace-pre-wrap transition ${configured ? 'border-primary/20 bg-primary/5 text-primary hover:bg-primary/10' : missingStyle} ${selected ? selectedRing : ''}`}
        onClick={() => onSelect({ kind: 'key', name: key })}
      >
        {showCodes ? code : configured ? value || 'Trống' : 'chưa thiết lập'}
      </button>
    );
  });
}

function DocumentTable({
  table,
  ...props
}: DocumentSelection & { table: OutlineTable }) {
  const { key, rows, removed } = table;
  const isMarker = key !== null;
  const configured = isMarker && Object.hasOwn(props.config.tables, key);
  const selected =
    props.selection?.kind === 'table' && props.selection.name === key;

  return (
    <div className="border-border overflow-clip rounded-lg border">
      {isMarker && (
        <button
          type="button"
          data-word-table={key}
          aria-pressed={selected}
          className={`bg-muted hover:bg-primary/5 flex w-full flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 text-left text-xs font-medium wrap-anywhere transition ${selected ? selectedRing : ''}`}
          onClick={() => props.onSelect({ kind: 'table', name: key })}
        >
          <span>
            Bảng: {key} · {countGeneratedRows(table)} dòng
          </span>
          {!configured && (
            <span className={`rounded-md border px-1.5 ${missingStyle}`}>
              chưa thiết lập
            </span>
          )}
          {removed && (
            <span className="text-muted-foreground">bỏ vì không có dòng</span>
          )}
        </button>
      )}
      <table
        className={`w-full border-collapse text-xs ${removed ? 'opacity-60' : ''}`}
      >
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={index}
              className={row.generated ? 'bg-primary/5' : undefined}
            >
              {row.cells.map((cell, cellIndex) => {
                const text = row.texts?.[cellIndex];
                return (
                  <td
                    key={cellIndex}
                    className="border-border border-t border-r px-3 py-2 align-top wrap-anywhere whitespace-pre-wrap last:border-r-0"
                  >
                    {props.textDrafts &&
                    row.row !== null &&
                    text !== undefined ? (
                      <EditableText
                        path={{
                          kind: 'cell',
                          body: table.body,
                          row: row.row,
                          cell: cellIndex,
                        }}
                        raw={text}
                        locked={row.locked?.[cellIndex] ?? null}
                        drafts={props.textDrafts}
                        onChange={props.onTextChange}
                      />
                    ) : (
                      <DocumentSegments {...props} segments={cell} />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function WordOutlineView({
  resource,
  date,
  onDateChange,
  templateKeys,
  documentRef,
  onToggleTextEdit,
  ...selectionProps
}: Omit<DocumentSelection, 'showCodes'> & {
  onToggleTextEdit: () => void;
  resource: ReturnType<typeof useWordOutline>;
  date: string;
  onDateChange: (value: string) => void;
  templateKeys: string[];
  documentRef: RefObject<HTMLDivElement | null>;
}) {
  const [showCodes, setShowCodes] = useState(false);
  const { outline, loading, error, retry } = resource;
  const configured = templateKeys.filter((name) =>
    Object.hasOwn(selectionProps.config.placeholders, name),
  ).length;
  const segmentProps = { ...selectionProps, showCodes };
  const { textDrafts, onTextChange } = selectionProps;
  const editing = textDrafts !== null;
  const changed = Object.keys(textDrafts ?? {}).length > 0;

  return (
    <section className={`min-w-0 ${filterPanel}`} aria-label="Mẫu báo cáo">
      <div className="flex flex-wrap items-end gap-x-3 gap-y-2">
        <div className="mr-auto">
          <h2 className="text-foreground text-sm font-semibold">Mẫu báo cáo</h2>
          <p className="text-muted-foreground text-xs" role="status">
            {loading
              ? 'Đang cập nhật số liệu…'
              : !date
                ? 'Chọn ngày lấy số liệu.'
                : `${configured}/${templateKeys.length} chỗ điền đã thiết lập`}
          </p>
        </div>
        <div className="w-44">
          <WordInput
            type="date"
            label="Số liệu ngày"
            value={date}
            onChange={onDateChange}
          />
        </div>
        <button
          type="button"
          className={editing ? primaryButton : secondaryButton}
          aria-pressed={editing}
          disabled={editing ? changed : loading || !outline?.blocks.length}
          title={changed ? 'Bấm Lưu hoặc Hủy để thoát sửa chữ.' : undefined}
          onClick={onToggleTextEdit}
        >
          Sửa chữ
        </button>
        {!editing && (
          <div
            role="group"
            aria-label="Cách hiển thị"
            className="border-border bg-muted inline-flex rounded-lg border p-0.5"
          >
            {[false, true].map((isCode) => (
              <button
                key={String(isCode)}
                type="button"
                className={
                  isCode === showCodes
                    ? primaryButton
                    : secondaryButton + ' border-transparent bg-transparent'
                }
                aria-pressed={showCodes === isCode}
                onClick={() => setShowCodes(isCode)}
              >
                {isCode ? 'Hiện mã' : 'Hiện số liệu'}
              </button>
            ))}
          </div>
        )}
      </div>
      {error && <LoadError retry={retry}>{error}</LoadError>}
      {outline?.error && (
        <p role="alert" className="text-destructive text-sm">
          {outline.error}
        </p>
      )}
      {outline && outline.warnings.length > 0 && (
        <ul className="border-warning/30 list-disc rounded-lg border bg-amber-500/10 py-2 pr-3 pl-7 text-sm text-amber-900">
          {outline.warnings.map((warning, index) => (
            <li key={index}>{warning}</li>
          ))}
        </ul>
      )}
      <div
        ref={documentRef}
        className="border-border bg-background max-h-[55dvh] min-h-48 space-y-2 overflow-auto rounded-lg border p-3 text-sm wrap-anywhere lg:max-h-[calc(100dvh-19rem)]"
      >
        {outline?.blocks.length === 0 && (
          <p className="text-muted-foreground">
            Mẫu báo cáo không có nội dung.
          </p>
        )}
        {outline?.blocks.map((block, index) =>
          block.kind === 'table' ? (
            <DocumentTable key={index} table={block} {...segmentProps} />
          ) : textDrafts ? (
            <div key={index}>
              <EditableText
                path={block.path}
                raw={block.text}
                locked={block.locked}
                drafts={textDrafts}
                onChange={onTextChange}
              />
            </div>
          ) : (
            <p key={index} className="whitespace-pre-wrap">
              <span
                className={
                  block.dropped
                    ? 'text-muted-foreground line-through opacity-70'
                    : undefined
                }
              >
                <DocumentSegments {...segmentProps} segments={block.segments} />
              </span>
              {block.dropped && (
                <span className="bg-muted text-muted-foreground ml-1.5 rounded-md px-1.5 py-0.5 text-xs">
                  bỏ vì = 0
                </span>
              )}
            </p>
          ),
        )}
      </div>
    </section>
  );
}
