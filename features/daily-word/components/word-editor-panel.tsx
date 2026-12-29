import { ArrowLeft, Trash2 } from 'lucide-react';
import type { RefObject } from 'react';
import { filterPanel } from '@/features/daily-report/components/report-controls';
import { RowAction } from '@/shared/ui/row-action';
import type { DailyWordConfig, Source } from '../types/daily-word.types';
import {
  countGeneratedRows,
  summarizePlaceholder,
  summarizeTable,
  type indexOutline,
  type WordSelection,
} from '../word-designer-data';
import { PlaceholderEditor } from './placeholder-editor';
import { TableEditor } from './table-editor';

type PanelData = {
  config: DailyWordConfig;
  sources: Source[];
  index: ReturnType<typeof indexOutline>;
};

function EditorList({
  config,
  sources,
  index,
  templateKeys,
  templateTables,
  onSelect,
  onDelete,
}: PanelData & {
  templateKeys: string[];
  templateTables: string[];
  onSelect: (selection: WordSelection) => void;
  onDelete: (selection: WordSelection) => void;
}) {
  const rows: WordSelection[] = [
    ...templateKeys.map((name) => ({ kind: 'key' as const, name })),
    ...templateTables.map((name) => ({ kind: 'table' as const, name })),
  ];
  const orphans: WordSelection[] = [
    ...Object.keys(config.placeholders)
      .filter((name) => !templateKeys.includes(name))
      .map((name) => ({ kind: 'key' as const, name })),
    ...Object.keys(config.tables)
      .filter((name) => !templateTables.includes(name))
      .map((name) => ({ kind: 'table' as const, name })),
  ];

  function renderRow(item: WordSelection, orphan = false) {
    const { kind, name } = item;
    const isKey = kind === 'key';
    const configured = Object.hasOwn(
      isKey ? config.placeholders : config.tables,
      name,
    );
    const summary = isKey
      ? summarizePlaceholder(
          configured ? config.placeholders[name] : undefined,
          sources,
        )
      : summarizeTable(configured ? config.tables[name] : undefined, sources);
    const table = index.tables.get(name);
    const value = isKey
      ? index.keys.get(name)?.value
      : table && `${countGeneratedRows(table)} dòng`;
    const label = isKey ? `{{${name}}}` : `Bảng: ${name}`;

    return (
      <li key={`${kind}:${name}`} className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onSelect(item)}
          className="hover:bg-muted focus-visible:outline-primary flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-left transition focus-visible:outline-2 focus-visible:-outline-offset-2"
        >
          <span
            aria-hidden
            className={`h-2 w-2 shrink-0 rounded-full ${configured ? 'bg-success' : 'bg-warning'}`}
          />
          <span className="min-w-0 flex-1">
            <span
              className="text-foreground block truncate text-sm font-medium"
              title={label}
            >
              {label}
            </span>
            <span
              className="text-muted-foreground block truncate text-xs"
              title={summary}
            >
              {summary}
            </span>
          </span>
          {value !== undefined && (
            <span
              className="text-foreground max-w-[35%] truncate text-right text-xs font-medium"
              title={value}
            >
              {value || (configured ? 'Trống' : '—')}
            </span>
          )}
        </button>
        {orphan && (
          <RowAction
            icon={Trash2}
            label={`Xóa ${label}`}
            tone="danger"
            onClick={() => onDelete(item)}
          />
        )}
      </li>
    );
  }

  return (
    <>
      <h2 tabIndex={-1} className="text-foreground text-sm font-semibold">
        Chỗ điền và bảng
      </h2>
      {rows.length ? (
        <ul className="divide-border divide-y">
          {rows.map((item) => renderRow(item))}
        </ul>
      ) : (
        <p className="text-muted-foreground text-sm">
          Mẫu không có chỗ điền hoặc bảng được đánh dấu.
        </p>
      )}
      {orphans.length > 0 && (
        <section className="border-border space-y-1 border-t pt-3">
          <h3 className="text-muted-foreground text-xs font-semibold">
            Không có trong mẫu
          </h3>
          <ul className="divide-border divide-y">
            {orphans.map((item) => renderRow(item, true))}
          </ul>
        </section>
      )}
    </>
  );
}

function EditorHeading({
  title,
  onBack,
}: {
  title: string;
  onBack: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <RowAction
        icon={ArrowLeft}
        label="Về danh sách"
        tone="neutral"
        onClick={onBack}
      />
      <h2
        tabIndex={-1}
        className="text-foreground text-sm font-semibold wrap-anywhere"
      >
        {title}
      </h2>
    </div>
  );
}

export function WordEditorPanel({
  config,
  sources,
  index,
  selection,
  editorRef,
  templateKeys,
  templateTables,
  onSelect,
  onBack,
  onChange,
  onDelete,
}: PanelData & {
  selection: WordSelection | null;
  editorRef: RefObject<HTMLElement | null>;
  templateKeys: string[];
  templateTables: string[];
  onSelect: (selection: WordSelection) => void;
  onBack: () => void;
  onChange: (config: DailyWordConfig) => void;
  onDelete: (selection: WordSelection) => void;
}) {
  const table =
    selection?.kind === 'table' ? index.tables.get(selection.name) : undefined;
  const key =
    selection?.kind === 'key' ? index.keys.get(selection.name) : undefined;
  const value =
    selection?.kind === 'table' && table
      ? `${countGeneratedRows(table)} dòng`
      : key?.value;

  return (
    <aside
      ref={editorRef}
      aria-label="Thiết lập chỗ điền và bảng"
      className={`min-w-0 lg:sticky lg:top-3 lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto ${filterPanel}`}
    >
      {selection ? (
        <>
          <EditorHeading
            title={
              selection.kind === 'key'
                ? `{{${selection.name}}}`
                : `Bảng: ${selection.name}`
            }
            onBack={onBack}
          />
          {(key || value !== undefined) && (
            <div className="border-border bg-muted/40 space-y-2 rounded-lg border p-3">
              {key && (
                <p className="text-muted-foreground text-sm wrap-anywhere whitespace-pre-wrap">
                  {key.context.map((segment, position) =>
                    'text' in segment ? (
                      segment.text
                    ) : segment.key === selection.name ? (
                      <mark
                        key={position}
                        className="bg-primary/10 text-primary rounded-md px-1.5"
                      >{`{{${segment.key}}}`}</mark>
                    ) : (
                      `{{${segment.key}}}`
                    ),
                  )}
                </p>
              )}
              <p className="text-foreground text-lg font-semibold wrap-anywhere whitespace-pre-wrap">
                {value || 'Trống'}
              </p>
            </div>
          )}
          {selection.kind === 'key' ? (
            <PlaceholderEditor
              key={selection.name}
              value={config.placeholders[selection.name]}
              sources={sources}
              onChange={(next) =>
                onChange({
                  ...config,
                  placeholders: {
                    ...config.placeholders,
                    [selection.name]: next,
                  },
                })
              }
            />
          ) : (
            <TableEditor
              key={selection.name}
              value={config.tables[selection.name]}
              sources={sources}
              onChange={(next) =>
                onChange({
                  ...config,
                  tables: { ...config.tables, [selection.name]: next },
                })
              }
            />
          )}
        </>
      ) : (
        <EditorList
          config={config}
          sources={sources}
          index={index}
          templateKeys={templateKeys}
          templateTables={templateTables}
          onSelect={onSelect}
          onDelete={onDelete}
        />
      )}
    </aside>
  );
}
