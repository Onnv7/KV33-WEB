'use client';

import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { FloatingPopup } from './floating-popup';

type SelectOption = {
  label: string;
  value: string;
};

type CustomSelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  id?: string;
  disabled?: boolean;
  showSearch?: boolean;
  selectedLabel?: string;
  compact?: boolean;
  invalid?: boolean;
  ariaLabel?: string;
  remoteSearch?: {
    onChange: (keyword: string) => void;
    placeholder?: string;
    message?: string;
    footer?: ReactNode;
  };
};

import { Check, ChevronDown, Search } from 'lucide-react';

export default function DropList({
  value,
  onChange,
  options,
  placeholder = 'Chọn...',
  className = '',
  id,
  disabled,
  showSearch = true,
  selectedLabel,
  compact = false,
  invalid = false,
  ariaLabel,
  remoteSearch,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const valueId = id ? `${id}-value` : undefined;

  const label =
    selectedLabel ?? options.find((option) => option.value === value)?.label;

  const filteredOptions = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase('vi');

    if (remoteSearch || !keyword) return options;

    return options.filter((option) =>
      option.label.toLocaleLowerCase('vi').includes(keyword),
    );
  }, [options, search, remoteSearch]);

  useEffect(() => {
    if (!open) return;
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
  }, [open]);

  useEffect(() => {
    if (!open || !showSearch) return;
    const frame = requestAnimationFrame(() => searchInputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open, showSearch]);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div
      ref={dropdownRef}
      className={`relative ${className}`}
      aria-invalid={invalid || undefined}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.stopPropagation();
          event.nativeEvent.stopImmediatePropagation();
          setOpen(false);
          triggerRef.current?.focus();
        }
      }}
    >
      {/* TRIGGER */}
      <button
        ref={triggerRef}
        id={id}
        disabled={disabled}
        type="button"
        onClick={() => {
          if (!open) {
            setSearch('');
            remoteSearch?.onChange('');
          }
          setOpen((prev) => !prev);
        }}
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-describedby={valueId}
        className={`bg-background flex w-full items-center justify-between rounded-lg border transition-all outline-none disabled:opacity-50 ${
          compact
            ? 'focus-visible:ring-primary/30 h-8 gap-1 px-2 text-xs focus-visible:ring-2'
            : 'h-10 gap-3 px-3 text-sm'
        } ${invalid ? 'border-red-500' : open ? 'border-primary ring-primary/10 ring-2' : 'border-border hover:border-primary/50'}`}
      >
        <span
          id={valueId}
          className={`truncate ${
            label ? 'text-foreground font-medium' : 'text-muted-foreground'
          }`}
        >
          {label || placeholder}
        </span>

        <ChevronDown
          size={16}
          className={`text-muted-foreground shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* DROPDOWN MENU */}
      {open && !disabled && (
        <FloatingPopup
          anchorRef={triggerRef}
          popupRef={popupRef}
          className={remoteSearch ? undefined : 'w-max'}
        >
          {/* SEARCH */}
          {showSearch && (
            <div className="relative mb-1.5">
              <Search
                size={15}
                className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2"
              />

              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  remoteSearch?.onChange(event.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (filteredOptions.length === 1)
                      handleSelect(filteredOptions[0].value);
                  }
                }}
                aria-label={remoteSearch?.placeholder ?? 'Tìm kiếm'}
                placeholder={remoteSearch?.placeholder ?? 'Tìm kiếm...'}
                className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:border-primary w-full rounded-lg border py-2 pr-3 pl-9 text-sm transition-colors outline-none"
              />
            </div>
          )}

          {/* OPTIONS */}
          <div className="max-h-64 overflow-y-auto">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => {
                const isSelected = value === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelect(option.value)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                      isSelected
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'text-foreground hover:bg-muted'
                    }`}
                  >
                    <span className="truncate">{option.label}</span>

                    {isSelected && (
                      <Check size={16} className="text-primary shrink-0" />
                    )}
                  </button>
                );
              })
            ) : (
              <div
                role="status"
                className="text-muted-foreground px-3 py-4 text-center text-sm"
              >
                {remoteSearch?.message ?? 'Không tìm thấy kết quả phù hợp.'}
              </div>
            )}
          </div>
          {remoteSearch?.footer}
        </FloatingPopup>
      )}
    </div>
  );
}
