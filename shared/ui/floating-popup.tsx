'use client';

import { type ReactNode, type RefObject, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';

const GAP = 8;
const EDGE = 8;

type FloatingPopupProps = {
  anchorRef: RefObject<HTMLElement | null>;
  popupRef: RefObject<HTMLDivElement | null>;
  minWidth?: number;
  className?: string;
  children: ReactNode;
};

export function FloatingPopup({
  anchorRef,
  popupRef,
  minWidth = 0,
  className = '',
  children,
}: FloatingPopupProps) {
  useLayoutEffect(() => {
    const place = () => {
      const anchor = anchorRef.current;
      const popup = popupRef.current;
      if (!anchor || !popup) return;

      const rect = anchor.getBoundingClientRect();
      popup.style.minWidth = `${Math.max(minWidth, rect.width)}px`;
      popup.style.maxWidth = `${window.innerWidth - EDGE * 2}px`;

      const height = popup.offsetHeight;
      const width = popup.offsetWidth;
      const spaceBelow = window.innerHeight - rect.bottom - GAP - EDGE;
      const spaceAbove = rect.top - GAP - EDGE;
      const openUp = height > spaceBelow && spaceAbove > spaceBelow;

      const top = openUp
        ? Math.max(EDGE, rect.top - GAP - height)
        : rect.bottom + GAP;
      const left = Math.max(
        EDGE,
        Math.min(rect.left, window.innerWidth - width - EDGE),
      );

      popup.style.top = `${top}px`;
      popup.style.left = `${left}px`;
    };

    place();
    const observer = new ResizeObserver(place);
    if (popupRef.current) observer.observe(popupRef.current);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [anchorRef, popupRef, minWidth]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={popupRef}
      className={`border-border bg-card fixed top-0 left-0 z-[110] overflow-hidden rounded-xl border p-1.5 shadow-xl shadow-black/10 ${className}`}
    >
      {children}
    </div>,
    document.body,
  );
}
