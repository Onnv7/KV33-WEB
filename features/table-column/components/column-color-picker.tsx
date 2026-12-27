'use client';

import { Check } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { colorLabel, columnPalette, columnShades } from '../column-colors';
import type { ColumnColor, ColumnShade } from '../types/table-column.types';

const popoverWidth = 224;
const popoverHeight = 160;
const gap = 4;
const margin = 8;

const textChoices = ['auto', null] as const;

export function ColumnSwatch({ shade }: { shade?: ColumnShade }) {
  return (
    <span
      aria-hidden="true"
      className={`block size-5 shrink-0 rounded-md border ${
        shade
          ? `border-black/10 ${columnPalette[shade].swatch}`
          : 'border-muted-foreground/50 bg-card border-dashed'
      }`}
    />
  );
}

export function ColumnColorPicker({
  label,
  value,
  shade,
  disabled,
  onChange,
}: {
  label: string;
  value: ColumnColor | null;
  shade?: ColumnShade;
  disabled?: boolean;
  onChange: (color: ColumnColor | null) => void;
}) {
  const [position, setPosition] = useState<{
    left: number;
    top?: number;
    bottom?: number;
  } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const open = position !== null;

  useEffect(() => {
    if (!open) return;
    popoverRef.current
      ?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
      ?.focus();

    const dismiss = () => setPosition(null);
    const dismissOutside = (event: Event) => {
      const target = event.target as Node;
      if (
        !popoverRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      )
        dismiss();
    };
    document.addEventListener('mousedown', dismissOutside);
    document.addEventListener('scroll', dismissOutside, true);
    window.addEventListener('resize', dismiss);
    return () => {
      document.removeEventListener('mousedown', dismissOutside);
      document.removeEventListener('scroll', dismissOutside, true);
      window.removeEventListener('resize', dismiss);
    };
  }, [open]);

  function toggle() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (open || !rect) {
      setPosition(null);
      return;
    }
    const left = Math.max(
      margin,
      Math.min(rect.left, window.innerWidth - popoverWidth - margin),
    );
    setPosition(
      rect.bottom + popoverHeight > window.innerHeight
        ? { left, bottom: window.innerHeight - rect.top + gap }
        : { left, top: rect.bottom + gap },
    );
  }

  function close() {
    setPosition(null);
    triggerRef.current?.focus();
  }

  function choose(color: ColumnColor | null) {
    close();
    if (color !== value) onChange(color);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (!open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopImmediatePropagation();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const buttons = [...(popoverRef.current?.querySelectorAll('button') ?? [])];
    const edge = event.shiftKey ? buttons[0] : buttons.at(-1);
    if (document.activeElement === edge) {
      event.preventDefault();
      close();
    }
  }

  return (
    <span className="-ml-1.5 flex" onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}: ${colorLabel(value)}`}
        title={colorLabel(value)}
        onClick={toggle}
        className="hover:bg-muted focus-visible:outline-primary rounded-lg p-1.5 focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <ColumnSwatch shade={shade} />
      </button>
      {position &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={label}
            style={{ ...position, width: popoverWidth }}
            className="border-border bg-card fixed z-[110] space-y-2 rounded-xl border p-3 shadow-xl"
          >
            <div className="grid grid-cols-2 gap-2">
              {textChoices.map((color) => (
                <button
                  key={color ?? 'off'}
                  type="button"
                  aria-pressed={value === color}
                  onClick={() => choose(color)}
                  className="border-border text-foreground hover:bg-muted aria-pressed:border-primary aria-pressed:bg-primary/5 focus-visible:outline-primary inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border text-sm font-medium focus-visible:outline-2"
                >
                  {value === color && <Check size={14} aria-hidden="true" />}
                  {colorLabel(color)}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-4 justify-items-center gap-2">
              {columnShades.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-pressed={value === color}
                  aria-label={columnPalette[color].label}
                  title={columnPalette[color].label}
                  onClick={() => choose(color)}
                  className={`focus-visible:outline-primary aria-pressed:ring-foreground flex size-8 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 aria-pressed:ring-2 aria-pressed:ring-offset-2 ${columnPalette[color].swatch}`}
                >
                  {value === color && (
                    <Check
                      size={16}
                      aria-hidden="true"
                      className="text-slate-950"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>,
          document.body,
        )}
    </span>
  );
}
