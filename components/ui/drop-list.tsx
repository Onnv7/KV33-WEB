'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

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
};

import { Check, ChevronDown, Search } from 'lucide-react';

export default function DropList({
  value,
  onChange,
  options,
  placeholder = 'Chọn...',
  className = '',
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find((option) => option.value === value);

  // Lọc danh sách theo nội dung tìm kiếm
  const filteredOptions = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase('vi');

    if (!keyword) return options;

    return options.filter((option) =>
      option.label.toLocaleLowerCase('vi').includes(keyword),
    );
  }, [options, search]);

  // Đóng dropdown khi click bên ngoài
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setSearch('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Focus ô tìm kiếm khi mở dropdown
  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    } else {
      setSearch('');
    }
  }, [open]);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setOpen(false);
    setSearch('');
  };

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      {/* TRIGGER */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`bg-background flex h-10 w-full items-center justify-between gap-3 rounded-lg border px-3 text-sm transition-all outline-none ${
          open
            ? 'border-primary ring-primary/10 ring-2'
            : 'border-border hover:border-primary/50'
        }`}
      >
        <span
          className={`truncate ${
            selectedOption
              ? 'text-foreground font-medium'
              : 'text-muted-foreground'
          }`}
        >
          {selectedOption?.label || placeholder}
        </span>

        <ChevronDown
          size={16}
          className={`text-muted-foreground shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* DROPDOWN MENU */}
      {open && (
        <div className="border-border bg-card animate-in fade-in slide-in-from-top-1 absolute top-full left-0 z-50 mt-2 w-full min-w-max overflow-hidden rounded-xl border p-1.5 shadow-xl shadow-black/10 duration-150">
          {/* SEARCH */}
          <div className="relative mb-1.5">
            <Search
              size={15}
              className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2"
            />

            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setOpen(false);
                }

                if (e.key === 'Enter' && filteredOptions.length === 1) {
                  handleSelect(filteredOptions[0].value);
                }
              }}
              placeholder="Tìm kiếm..."
              className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:border-primary w-full rounded-lg border py-2 pr-3 pl-9 text-sm transition-colors outline-none"
            />
          </div>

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
              <div className="text-muted-foreground px-3 py-6 text-center text-sm">
                Không tìm thấy kết quả phù hợp.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
