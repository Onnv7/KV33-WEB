import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  DailyWordConfig,
  Source,
  TemplateSettings,
  TemplateView,
  TextEdit,
} from '../types/daily-word.types';
import { useWordOutline } from '../use-word-outline';
import { indexOutline, type WordSelection } from '../word-designer-data';
import type { TextDrafts } from '../word-text-drafts';
import { WordEditorPanel } from './word-editor-panel';
import { WordOutlineView } from './word-outline-view';

function scrollToItem(scrollArea: HTMLDivElement | null, item: WordSelection) {
  const chip = scrollArea?.querySelector(
    `[data-word-${item.kind}="${CSS.escape(item.name)}"]`,
  );
  const options = {
    block: 'center',
    inline: 'nearest',
    container: 'nearest',
  } as const;
  chip?.scrollIntoView(options);
  return Boolean(chip);
}

export function WordDesigner({
  draft,
  saved,
  sources,
  date,
  onDateChange,
  onConfigChange,
  textDrafts,
  onToggleTextEdit,
  onTextChange,
}: {
  draft: TemplateSettings;
  saved: TemplateView;
  sources: Source[];
  date: string;
  onDateChange: (date: string) => void;
  onConfigChange: (config: DailyWordConfig) => void;
  textDrafts: TextDrafts | null;
  onToggleTextEdit: () => void;
  onTextChange: (edit: TextEdit) => void;
}) {
  const { config } = draft;
  const resource = useWordOutline(draft, date);
  const index = useMemo(
    () => indexOutline(resource.outline),
    [resource.outline],
  );
  const templateKeys = [...new Set([...index.keys.keys(), ...saved.keys])];
  const templateTables = [
    ...new Set([...index.tables.keys(), ...saved.tables]),
  ];
  const [selection, setSelection] = useState<WordSelection | null>(null);
  const documentRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLElement>(null);
  const pendingScroll = useRef<WordSelection | null>(null);

  useEffect(() => {
    const item = pendingScroll.current;
    if (item && scrollToItem(documentRef.current, item))
      pendingScroll.current = null;
  }, [resource.outline]);

  function select(item: WordSelection, fromList = false) {
    const { kind, name } = item;
    if (kind === 'key' && !Object.hasOwn(config.placeholders, name)) {
      onConfigChange({
        ...config,
        placeholders: {
          ...config.placeholders,
          [name]: { kind: 'text', text: '' },
        },
      });
    }
    if (kind === 'table' && !Object.hasOwn(config.tables, name)) {
      onConfigChange({
        ...config,
        tables: {
          ...config.tables,
          [name]: {
            source: 'inspection',
            filters: [],
            sortBy: [],
            cells: [],
            whenEmpty: 'keep',
          },
        },
      });
    }
    pendingScroll.current =
      fromList && !scrollToItem(documentRef.current, item) ? item : null;
    setSelection(item);
    requestAnimationFrame(() => {
      const editor = editorRef.current;
      if (!editor) return;
      editor.scrollTop = 0;
      editor.querySelector('h2')?.focus({ preventScroll: true });
      if (!fromList && !window.matchMedia('(min-width: 64rem)').matches) {
        editor.scrollIntoView({ block: 'start' });
      }
    });
  }

  function back() {
    pendingScroll.current = null;
    setSelection(null);
    requestAnimationFrame(() => {
      if (editorRef.current) editorRef.current.scrollTop = 0;
      editorRef.current?.querySelector('h2')?.focus({ preventScroll: true });
    });
  }

  function remove({ kind, name }: WordSelection) {
    if (kind === 'key') {
      const placeholders = { ...config.placeholders };
      delete placeholders[name];
      onConfigChange({ ...config, placeholders });
    } else {
      const tables = { ...config.tables };
      delete tables[name];
      onConfigChange({ ...config, tables });
    }
  }

  return (
    <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_25rem]">
      <WordOutlineView
        resource={resource}
        date={date}
        onDateChange={onDateChange}
        templateKeys={templateKeys}
        config={config}
        selection={selection}
        onSelect={select}
        documentRef={documentRef}
        textDrafts={textDrafts}
        onToggleTextEdit={onToggleTextEdit}
        onTextChange={onTextChange}
      />
      <WordEditorPanel
        selection={selection}
        editorRef={editorRef}
        templateKeys={templateKeys}
        templateTables={templateTables}
        config={config}
        sources={sources}
        index={index}
        onSelect={(item) => select(item, true)}
        onBack={back}
        onChange={onConfigChange}
        onDelete={remove}
      />
    </div>
  );
}
