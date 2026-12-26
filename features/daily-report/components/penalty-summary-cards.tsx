import {
  BadgeDollarSign,
  Building2,
  ClipboardList,
  TriangleAlert,
} from 'lucide-react';
import { groupKey, groupLabels, penaltyNumber } from '../penalty-breakdowns';
import { fineText } from '../penalty-values';
import type { PenaltySummary } from '../types/penalty.types';

const cards = [
  {
    key: 'facilities',
    label: 'Cơ sở bị xử phạt',
    icon: Building2,
    tone: 'bg-blue-50 text-blue-700',
  },
  {
    key: 'shortcomingCount',
    label: 'Tồn tại thiếu sót',
    icon: ClipboardList,
    tone: 'bg-amber-50 text-amber-700',
  },
  {
    key: 'violationCount',
    label: 'Hành vi VPHC',
    icon: TriangleAlert,
    tone: 'bg-orange-50 text-orange-700',
  },
  {
    key: 'fineMillions',
    label: 'Tiền phạt',
    icon: BadgeDollarSign,
    tone: 'bg-emerald-50 text-emerald-700',
  },
] as const;

export function PenaltySummaryCards({
  data,
  onSelect,
}: {
  data: PenaltySummary;
  onSelect: (title: string) => void;
}) {
  const groups = new Map(data.byGroup.map((row) => [groupKey(row.group), row]));

  return (
    <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 lg:grid-cols-4">
      {cards.map(({ key, label, icon: Icon, tone }) => {
        const format = key === 'fineMillions' ? fineText : penaltyNumber;
        return (
          <button
            key={key}
            type="button"
            aria-haspopup="dialog"
            onClick={() => onSelect(label)}
            className={`min-w-0 rounded-xl p-3 text-left hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 ${tone}`}
          >
            <span className="flex items-center gap-2 text-sm font-medium">
              <Icon size={18} className="shrink-0" aria-hidden />
              {label}
            </span>
            <span className="mt-2 block text-xl font-bold wrap-anywhere tabular-nums sm:text-2xl">
              {format(data[key])}
            </span>
            <span className="mt-2 block space-y-1 border-t border-current/20 pt-2 text-xs">
              {(['1', '2', 'none'] as const).map((group) => {
                const row = groups.get(group);
                if (group === 'none' && !row) return null;
                return (
                  <span key={group} className="flex justify-between gap-2">
                    <span>{groupLabels[group]}</span>
                    <span className="text-right font-semibold tabular-nums">
                      {format(row?.[key] ?? 0)}
                    </span>
                  </span>
                );
              })}
            </span>
          </button>
        );
      })}
    </div>
  );
}
