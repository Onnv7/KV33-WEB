import {
  scrollableTabRowClass,
  useActiveTabScroll,
} from '@/features/daily-report/components/scrollable-tab-row';

export function SegmentedTabs<T extends string>({
  id,
  label,
  tabs,
  value,
  onChange,
}: {
  id: string;
  label: string;
  tabs: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const list = useActiveTabScroll<HTMLDivElement>(value);

  return (
    <div
      ref={list}
      role="tablist"
      aria-label={label}
      className={`bg-muted flex w-fit max-w-full gap-1 rounded-lg p-1 ${scrollableTabRowClass}`}
    >
      {tabs.map((item, index) => (
        <button
          key={item.value}
          id={`${id}-tab-${item.value}`}
          type="button"
          role="tab"
          aria-selected={value === item.value}
          aria-controls={`${id}-panel-${item.value}`}
          tabIndex={value === item.value ? 0 : -1}
          className={`shrink-0 rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition ${value === item.value ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
          onClick={() => onChange(item.value)}
          onKeyDown={(event) => {
            const destinations: Record<string, number> = {
              ArrowRight: (index + 1) % tabs.length,
              ArrowLeft: (index + tabs.length - 1) % tabs.length,
              Home: 0,
              End: tabs.length - 1,
            };
            if (!Object.hasOwn(destinations, event.key)) return;
            event.preventDefault();
            const next = tabs[destinations[event.key]].value;
            onChange(next);
            document.getElementById(`${id}-tab-${next}`)?.focus();
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
