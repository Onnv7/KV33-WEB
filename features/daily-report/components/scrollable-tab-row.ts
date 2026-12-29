'use client';

import { useEffect, useRef } from 'react';

export const scrollableTabRowClass =
  'min-w-0 max-w-full flex-nowrap overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

export function useActiveTabScroll<T extends HTMLElement>(activeKey: string) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    if (container.scrollWidth <= container.clientWidth) return;
    const active = container.querySelector<HTMLElement>(
      '[aria-current="page"], [aria-selected="true"]',
    );
    active?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
    });
  }, [activeKey]);

  return ref;
}
