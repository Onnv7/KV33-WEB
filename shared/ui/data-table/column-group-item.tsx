import type { ReactNode } from 'react';

export function ColumnGroupItem({
  name,
  checkedCount,
  totalCount,
  onToggle,
  children,
}: {
  name: string;
  checkedCount: number;
  totalCount: number;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div role="group" aria-label={name}>
      <label className="hover:bg-muted flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2">
        <span className="text-foreground min-w-0 flex-1 truncate text-sm font-semibold">
          {name}
        </span>
        <input
          type="checkbox"
          ref={(input) => {
            if (input)
              input.indeterminate =
                checkedCount > 0 && checkedCount < totalCount;
          }}
          checked={checkedCount === totalCount}
          onChange={onToggle}
          className="border-border accent-primary h-4 w-4 cursor-pointer rounded"
          aria-label={`Hiển thị nhóm ${name}`}
        />
      </label>
      <div className="border-border ml-3 space-y-1 border-l pl-1">
        {children}
      </div>
    </div>
  );
}
