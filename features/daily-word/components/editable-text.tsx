import { useLayoutEffect, useRef, useState } from 'react';
import type { TextEdit, TextPath } from '../types/daily-word.types';
import { pathKey, type TextDrafts } from '../word-text-drafts';

const boxClass =
  'block w-full rounded-md border px-1.5 py-0.5 text-left text-sm wrap-anywhere whitespace-pre-wrap';

export function EditableText({
  path,
  raw,
  drafts,
  onChange,
  locked = null,
}: {
  path: TextPath;
  raw: string;
  locked?: string | null;
  drafts: TextDrafts;
  onChange: (edit: TextEdit) => void;
}) {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const draft = drafts[pathKey(path)];
  const value = draft?.text ?? raw;
  const expected = draft?.expected ?? raw;
  const stateClass = draft
    ? 'border-warning ring-warning bg-amber-500/10 ring-1'
    : 'border-primary/30 border-dashed';

  useLayoutEffect(() => {
    const element = input.current;
    if (!element) return;
    element.style.height = 'auto';
    element.style.height = `${element.scrollHeight + element.offsetHeight - element.clientHeight}px`;
  }, [open, value]);

  useLayoutEffect(() => {
    const element = input.current;
    if (!element) return;
    element.focus();
    element.setSelectionRange(element.value.length, element.value.length);
  }, [open]);

  function change(text: string) {
    onChange({ path, expected, text });
  }

  if (locked)
    return (
      <span
        title={locked}
        className={`${boxClass} border-border bg-muted text-muted-foreground cursor-not-allowed border`}
      >
        {raw}
      </span>
    );

  if (!open)
    return (
      <button
        type="button"
        className={`${boxClass} ${stateClass} hover:border-primary transition`}
        onClick={() => setOpen(true)}
      >
        {value || <span className="text-muted-foreground">(trống)</span>}
      </button>
    );

  return (
    <textarea
      ref={input}
      rows={1}
      aria-label="Sửa chữ"
      className={`${boxClass} ${stateClass} bg-background focus:border-primary resize-none overflow-hidden outline-none`}
      value={value}
      onChange={(event) => {
        const text = event.currentTarget.value;
        change(
          path.kind === 'paragraph' ? text.replace(/[\r\n]+/g, ' ') : text,
        );
      }}
      onBlur={() => setOpen(false)}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'Escape') {
          event.preventDefault();
          change(expected);
          setOpen(false);
        } else if (
          event.key === 'Enter' &&
          (event.ctrlKey || event.metaKey || path.kind === 'paragraph')
        ) {
          event.preventDefault();
          setOpen(false);
        }
      }}
    />
  );
}
