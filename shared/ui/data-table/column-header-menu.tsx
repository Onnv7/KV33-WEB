'use client';

import { ArrowDownAZ, ArrowDownZA, ArrowUpDown, Filter } from 'lucide-react';
import { type RefObject, useEffect, useId, useRef, useState } from 'react';
import { FloatingPopup } from '../floating-popup';
import {
  appliedFilterValues,
  initialFilterValues,
  updateFilterValues,
} from './column-filter-selection';
import type { ColumnFilter, TableSorting } from './data-table.types';

type ColumnHeaderMenuProps = {
  header: string;
  filter?: ColumnFilter;
  sort?: { key: string };
  sorting?: TableSorting;
  onSortChange?: (sorting: TableSorting) => void;
};

const sortOptions = [
  { direction: 'asc', label: 'Sắp xếp A→Z', Icon: ArrowDownAZ },
  { direction: 'desc', label: 'Sắp xếp Z→A', Icon: ArrowDownZA },
] as const;

export function ColumnHeaderMenu({
  header,
  filter,
  sort,
  sorting,
  onSortChange,
}: ColumnHeaderMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popupId = useId();
  const direction =
    sort && sorting?.sortBy === sort.key ? sorting.sortDir : undefined;
  const filtered = !!filter?.selectedValues.length || !!filter?.value;
  const SortIcon =
    direction === 'asc'
      ? ArrowDownAZ
      : direction === 'desc'
        ? ArrowDownZA
        : ArrowUpDown;

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`${header}${filtered ? ', đang lọc' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? popupId : undefined}
        onClick={() => setOpen(!open)}
        className={`hover:text-primary focus-visible:outline-primary inline-flex max-w-full items-center gap-1.5 rounded-sm uppercase focus-visible:outline-2 focus-visible:outline-offset-2 ${filtered || direction ? 'text-primary font-bold' : 'text-inherit'}`}
      >
        <span>{header}</span>
        {filter && <Filter aria-hidden="true" size={13} className="shrink-0" />}
        {(direction || (!filter && sort)) && (
          <SortIcon aria-hidden="true" size={13} className="shrink-0" />
        )}
      </button>
      {open && (
        <HeaderPopup
          id={popupId}
          header={header}
          triggerRef={triggerRef}
          filter={filter}
          direction={direction}
          onSort={
            sort && onSortChange
              ? (sortDir) => onSortChange({ sortBy: sort.key, sortDir })
              : undefined
          }
          onClose={close}
        />
      )}
    </>
  );
}

type HeaderPopupProps = {
  id: string;
  header: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
  filter?: ColumnFilter;
  direction?: TableSorting['sortDir'];
  onSort?: (direction: TableSorting['sortDir']) => void;
  onClose: (returnFocus: boolean) => void;
};

function HeaderPopup({
  id,
  header,
  triggerRef,
  filter,
  direction,
  onSort,
  onClose,
}: HeaderPopupProps) {
  const popupRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const firstSortRef = useRef<HTMLButtonElement>(null);
  const selectAllRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState(() =>
    initialFilterValues(
      filter?.options.map(({ value }) => value) ?? [],
      filter?.selectedValues ?? [],
    ),
  );
  const query = search.trim().toLocaleLowerCase('vi');
  const visibleOptions =
    filter?.options.filter(({ label }) =>
      label.toLocaleLowerCase('vi').includes(query),
    ) ?? [];
  const visibleValues = visibleOptions.map(({ value }) => value);
  const selected = new Set(draft);
  const allChecked =
    visibleValues.length > 0 &&
    visibleValues.every((value) => selected.has(value));
  const partiallyChecked =
    !allChecked && visibleValues.some((value) => selected.has(value));

  useEffect(() => {
    (searchRef.current ?? firstSortRef.current)?.focus();
  }, []);

  useEffect(() => {
    if (selectAllRef.current)
      selectAllRef.current.indeterminate = partiallyChecked;
  }, [partiallyChecked]);

  useEffect(() => {
    const closeOutside = (event: Event) => {
      const target = event.target;
      if (
        target instanceof Node &&
        !triggerRef.current?.contains(target) &&
        !popupRef.current?.contains(target)
      ) {
        onClose(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose(true);
      }
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [onClose, triggerRef]);

  const apply = (values: string[]) => {
    filter?.onChange(values);
    onClose(true);
  };
  const checkboxClass =
    'size-4 shrink-0 accent-primary focus-visible:outline-primary';
  const optionClass =
    'hover:bg-muted flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5';

  return (
    <FloatingPopup anchorRef={triggerRef} popupRef={popupRef} minWidth={240}>
      <div
        id={id}
        role="dialog"
        aria-label={header}
        className="text-foreground max-h-[calc(100dvh-2rem)] w-60 max-w-full space-y-1 overflow-y-auto text-sm"
      >
        {onSort &&
          sortOptions.map(({ direction: value, label, Icon }, index) => (
            <button
              key={value}
              ref={index === 0 ? firstSortRef : undefined}
              type="button"
              aria-pressed={direction === value}
              onClick={() => {
                onSort(value);
                onClose(true);
              }}
              className={`hover:bg-muted focus-visible:outline-primary flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left ${direction === value ? 'text-primary font-semibold' : ''}`}
            >
              <Icon aria-hidden="true" size={16} />
              {label}
            </button>
          ))}
        {filter && filter.mode === 'text' && (
          <div className={onSort ? 'border-border border-t pt-1.5' : undefined}>
            <label
              className="mb-1 block text-xs font-medium"
              htmlFor={`${id}-text`}
            >
              Contains
            </label>
            <input
              id={`${id}-text`}
              ref={searchRef}
              type="search"
              value={filter.value ?? ''}
              onChange={(event) => filter.onTextChange?.(event.target.value)}
              placeholder="Enter text"
              className="border-border bg-background focus-visible:border-primary w-full rounded-md border px-2 py-1.5 outline-none"
            />
            <button
              type="button"
              onClick={() => filter.onTextChange?.('')}
              disabled={!filter.value}
              className="text-muted-foreground hover:text-foreground mt-2 rounded-sm text-xs disabled:opacity-40"
            >
              Clear filter
            </button>
          </div>
        )}
        {filter && filter.mode !== 'text' && (
          <div className={onSort ? 'border-border border-t pt-1.5' : undefined}>
            <input
              ref={searchRef}
              type="search"
              aria-label="Tìm giá trị"
              placeholder="Tìm giá trị…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="border-border bg-background focus-visible:border-primary mb-1 w-full rounded-md border px-2 py-1.5 outline-none"
            />
            <label className={optionClass}>
              <input
                ref={selectAllRef}
                type="checkbox"
                checked={allChecked}
                disabled={!visibleValues.length}
                onChange={(event) =>
                  setDraft(
                    updateFilterValues(
                      draft,
                      visibleValues,
                      event.target.checked,
                    ),
                  )
                }
                className={checkboxClass}
              />
              (Chọn tất cả)
            </label>
            <div className="max-h-48 overflow-y-auto">
              {visibleOptions.map(({ value, label }) => (
                <label key={value} className={optionClass}>
                  <input
                    type="checkbox"
                    checked={selected.has(value)}
                    onChange={(event) =>
                      setDraft(
                        updateFilterValues(
                          draft,
                          [value],
                          event.target.checked,
                        ),
                      )
                    }
                    className={checkboxClass}
                  />
                  <span className="wrap-anywhere">{label}</span>
                </label>
              ))}
              {!visibleOptions.length && (
                <p className="text-muted-foreground px-2 py-1.5">
                  Không có giá trị
                </p>
              )}
            </div>
            <div className="border-border mt-1 flex items-center justify-between gap-2 border-t px-2 pt-2">
              <button
                type="button"
                onClick={() => apply([])}
                disabled={!filter.selectedValues.length}
                className="text-muted-foreground hover:text-foreground focus-visible:outline-primary rounded-sm text-xs disabled:opacity-40"
              >
                Xóa lọc
              </button>
              <button
                type="button"
                disabled={
                  !filter.options.some(({ value }) => selected.has(value))
                }
                onClick={() =>
                  apply(
                    appliedFilterValues(
                      filter.options.map(({ value }) => value),
                      draft,
                    ),
                  )
                }
                className="bg-primary hover:bg-primary-hover focus-visible:outline-primary rounded-md px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
              >
                Áp dụng
              </button>
            </div>
          </div>
        )}
      </div>
    </FloatingPopup>
  );
}
