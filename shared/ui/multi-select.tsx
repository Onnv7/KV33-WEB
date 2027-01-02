'use client';

import { useEffect, useRef, useState } from 'react';
import { FloatingPopup } from './floating-popup';
import { Check, ChevronDown, X } from 'lucide-react';

export type MultiSelectOption<T extends string = string> = {
  label: string;
  value: T;
};

type MultiSelectProps<T extends string = string> = {
  value: T[];
  onChange: (value: T[]) => void;
  options: MultiSelectOption<T>[];
  placeholder?: string;
  className?: string;
  id?: string;
  disabled?: boolean;
  'aria-label'?: string;
  compact?: boolean;
};

export function MultiSelect<T extends string = string>({
  value,
  onChange,
  options,
  placeholder,
  className,
  id,
  disabled,
  'aria-label': ariaLabel,
  compact = false,
}: MultiSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const valueId = id ? `${id}-value` : undefined;
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !dropdownRef.current?.contains(target) &&
        !popupRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside, true);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
    };
  }, []);

  const toggleOption = (optionValue: T) => {
    const exists = value.includes(optionValue);

    onChange(
      exists
        ? value.filter((item) => item !== optionValue)
        : [...value, optionValue],
    );
  };
  const allSelected =
    options.length > 0 &&
    options.every((option) => value.includes(option.value));

  const selectAll = () => {
    onChange(options.map((option) => option.value));
  };

  const selectedLabels = options
    .filter((option) => value.includes(option.value))
    .map((option) => option.label);

  return (
    <div ref={dropdownRef} className={`relative ${className ?? ''}`}>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-describedby={valueId}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`bg-background flex w-full items-center justify-between gap-2 rounded-lg border text-left transition ${compact ? 'h-8 px-2 text-xs' : 'h-10 px-3 text-sm'} outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
          open
            ? 'border-primary ring-primary/10 ring-2'
            : 'border-border hover:border-primary/50'
        }`}
      >
        <span id={valueId} className="min-w-0 truncate">
          {value.length === 0 ? (
            <span className="text-muted-foreground">{placeholder}</span>
          ) : (
            <span className="text-foreground font-medium">
              {compact && selectedLabels.length > 0
                ? selectedLabels.join(', ')
                : selectedLabels.length > 0
                  ? `${selectedLabels.length} mục đã chọn`
                  : `${value.length} mục đã chọn`}
            </span>
          )}
        </span>

        <div className="flex shrink-0 items-center gap-1">
          {value.length > 0 && !disabled && (
            <span
              role="button"
              tabIndex={0}
              title="Xóa lựa chọn"
              onClick={(event) => {
                event.stopPropagation();
                onChange([]);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  event.stopPropagation();
                  onChange([]);
                }
              }}
              className="text-muted-foreground hover:bg-muted hover:text-foreground rounded p-1"
            >
              <X size={14} />
            </span>
          )}

          <ChevronDown
            size={16}
            className={`text-muted-foreground transition-transform ${
              open ? 'rotate-180' : ''
            }`}
          />
        </div>
      </button>

      {open && !disabled && (
        <FloatingPopup
          anchorRef={triggerRef}
          popupRef={popupRef}
          minWidth={220}
        >
          <div className="max-h-64 overflow-y-auto">
            {options.length === 0 ? (
              <p className="text-muted-foreground px-3 py-4 text-center text-sm">
                Không có dữ liệu lựa chọn
              </p>
            ) : (
              options.map((option) => {
                const isSelected = value.includes(option.value);

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => toggleOption(option.value)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                      isSelected
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-foreground hover:bg-muted'
                    }`}
                  >
                    <span className="min-w-0 break-words">{option.label}</span>

                    <span
                      className={`flex size-4 shrink-0 items-center justify-center rounded border ${
                        isSelected
                          ? 'border-primary bg-primary text-white'
                          : 'border-border'
                      }`}
                    >
                      {isSelected && <Check size={12} />}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <div className="border-border mt-1 flex items-center justify-between border-t px-2 pt-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={selectAll}
                disabled={allSelected}
                className="text-primary hover:text-primary/80 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40"
              >
                Chọn tất cả
              </button>

              <button
                type="button"
                onClick={() => onChange([])}
                disabled={value.length === 0}
                className="text-muted-foreground hover:text-foreground text-xs transition disabled:cursor-not-allowed disabled:opacity-40"
              >
                Bỏ chọn tất cả
              </button>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="bg-primary hover:bg-primary-hover rounded-md px-3 py-1.5 text-xs font-medium text-white transition"
            >
              Xong
            </button>
          </div>
        </FloatingPopup>
      )}
    </div>
  );
}
