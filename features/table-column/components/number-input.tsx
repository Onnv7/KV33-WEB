'use client';

import { useLayoutEffect, useRef, type InputHTMLAttributes } from 'react';
import { groupVietnameseNumber } from '../custom-values';

type NumberInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange' | 'type'
> & {
  value: string;
  decimal?: boolean;
  onValueChange: (value: string) => void;
};

function countSignificant(text: string) {
  return text.replace(/[^\d,-]/g, '').length;
}

export function NumberInput({
  value,
  decimal = false,
  onValueChange,
  ...props
}: NumberInputProps) {
  const ref = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);

  useLayoutEffect(() => {
    const input = ref.current;
    const wanted = caret.current;
    if (!input || wanted === null || document.activeElement !== input) return;
    caret.current = null;
    let position = 0;
    let seen = 0;
    while (position < input.value.length && seen < wanted) {
      if (/[\d,-]/.test(input.value[position])) seen += 1;
      position += 1;
    }
    input.setSelectionRange(position, position);
  }, [value]);

  return (
    <input
      {...props}
      ref={ref}
      inputMode={decimal ? 'decimal' : 'numeric'}
      value={value}
      onChange={(event) => {
        const raw = event.target.value;
        const cursor = event.target.selectionStart ?? raw.length;
        caret.current = countSignificant(raw.slice(0, cursor));
        onValueChange(groupVietnameseNumber(raw, decimal));
      }}
    />
  );
}
