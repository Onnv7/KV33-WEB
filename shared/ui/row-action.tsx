'use client';

import type { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const tones = {
  neutral: 'hover:bg-muted hover:text-foreground',
  primary: 'hover:bg-primary/10 hover:text-primary',
  warning: 'hover:bg-amber-500/10 hover:text-amber-700',
  danger: 'hover:bg-destructive/10 hover:text-destructive',
};

export function RowAction({
  icon: Icon,
  label,
  hint = label,
  tone = 'primary',
  disabled = false,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  hint?: string;
  tone?: keyof typeof tones;
  disabled?: boolean;
  onClick?: () => void;
}) {
  const [position, setPosition] = useState<{ x: number; y: number } | null>(
    null,
  );
  const show = (element: Element) => {
    const box = element.getBoundingClientRect();
    setPosition({ x: box.left + box.width / 2, y: box.top });
  };
  const hide = () => setPosition(null);
  const visible = position !== null;

  useEffect(() => {
    if (!visible) return;
    const close = () => setPosition(null);
    window.addEventListener('scroll', close, true);
    return () => window.removeEventListener('scroll', close, true);
  }, [visible]);

  return (
    <span
      className="inline-flex"
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') show(event.currentTarget);
      }}
      onPointerLeave={hide}
      onFocus={(event) => {
        if (event.target.matches(':focus-visible')) show(event.currentTarget);
      }}
      onBlur={hide}
    >
      <button
        type="button"
        aria-label={disabled && hint !== label ? `${label}. ${hint}` : label}
        disabled={disabled}
        onClick={() => {
          hide();
          onClick?.();
        }}
        className={`text-muted-foreground focus-visible:outline-primary rounded-lg p-2 transition focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-40 ${tones[tone]}`}
      >
        <Icon size={17} aria-hidden />
      </button>
      {position &&
        createPortal(
          <span
            role="tooltip"
            className="pointer-events-none fixed z-[120] w-max max-w-56 rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white shadow-lg"
            style={{
              left: position.x,
              top: position.y - 4,
              transform: `translate(${position.x > window.innerWidth - 120 ? '-85%' : '-50%'}, -100%)`,
            }}
          >
            {hint}
          </span>,
          document.body,
        )}
    </span>
  );
}
