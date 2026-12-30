'use client';

import { useId, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function BoardDrawer({
  side,
  title,
  open,
  onToggle,
  children,
}: {
  side: 'left' | 'right';
  title: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const id = useId();
  const left = side === 'left';
  const Chevron = left === open ? ChevronLeft : ChevronRight;
  return (
    <aside
      aria-label={title}
      className={`border-border bg-card absolute top-2 z-10 flex max-h-[calc(100%-1rem)] flex-col overflow-hidden rounded-lg border shadow-sm ${left ? 'left-2' : 'right-2'} ${open ? (left ? 'w-52 max-w-[44%]' : 'w-80 max-w-[52%]') : ''}`}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className="hover:bg-muted flex items-center justify-between gap-2 px-3 py-2 text-sm font-semibold"
      >
        {title}
        <Chevron size={16} aria-hidden />
      </button>
      <div
        id={id}
        hidden={!open}
        className="border-border overflow-y-auto border-t p-3"
      >
        {children}
      </div>
    </aside>
  );
}
