import type { LucideIcon } from 'lucide-react';
import { facetShortName, formatMetric, type Headline } from '../facets';
import type { Facet, FacetRow } from '../types/facet.types';

export type HeadlineCard = {
  id: string;
  label: string;
  icon: LucideIcon;
  tone: string;
  value: string;
  lines: { id: string; name: string; value: string }[];
  passive?: boolean;
};

const lineLimit = 4;
const columns: Record<number, string> = {
  3: 'md:grid-cols-3',
  4: 'lg:grid-cols-4',
  5: 'md:grid-cols-3 xl:grid-cols-5',
  6: 'md:grid-cols-3',
  7: 'lg:grid-cols-4',
  8: 'lg:grid-cols-4',
};

export function facetHeadlineCards<T>(
  headlines: Headline<T>[],
  totals: T,
  rows: FacetRow<T>[],
  facet: Facet,
): HeadlineCard[] {
  return headlines.map((headline) => ({
    id: String(headline.key),
    label: headline.label,
    icon: headline.icon,
    tone: headline.tone,
    value: formatMetric(headline, totals),
    lines: rows
      .filter((row) => headline.value(row) > 0)
      .sort((a, b) => headline.value(b) - headline.value(a))
      .map((row) => ({
        id: row.id,
        name: facetShortName(facet, row),
        value: formatMetric(headline, row),
      })),
  }));
}

export function FacetHeadlines({
  cards,
  onSelect,
}: {
  cards: HeadlineCard[];
  onSelect?: (title: string) => void;
}) {
  const ordered = [
    ...cards.filter(({ lines }) => lines.length > 0),
    ...cards.filter(({ lines }) => lines.length === 0),
  ];
  return (
    <div
      className={`grid gap-3 min-[400px]:grid-cols-2 ${columns[cards.length] ?? (cards.length > 8 ? 'md:grid-cols-3 xl:grid-cols-5' : '')}`}
    >
      {ordered.map((card) => {
        const className = `min-w-0 rounded-xl p-3 text-left ${card.tone}`;
        return onSelect && !card.passive ? (
          <button
            key={card.id}
            type="button"
            aria-haspopup="dialog"
            className={`${className} hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2`}
            onClick={() => onSelect(card.label)}
          >
            <CardContent card={card} />
          </button>
        ) : (
          <div key={card.id} className={className}>
            <CardContent card={card} />
          </div>
        );
      })}
    </div>
  );
}

function CardContent({ card }: { card: HeadlineCard }) {
  const { icon: Icon, label, value, lines } = card;
  return (
    <span className="block">
      <span className="flex items-center gap-2 text-sm font-medium">
        <Icon size={18} className="shrink-0" aria-hidden />
        {label}
      </span>
      <span className="mt-1 block text-xl font-bold wrap-anywhere tabular-nums sm:text-2xl">
        {value}
      </span>
      {lines.length > 0 && (
        <span className="mt-2 block space-y-1 border-t border-current/20 pt-2 text-xs">
          {lines.slice(0, lineLimit).map((line) => (
            <span key={line.id} className="flex justify-between gap-2">
              <span className="min-w-0 truncate" title={line.name}>
                {line.name}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">
                {line.value}
              </span>
            </span>
          ))}
          {lines.length > lineLimit && (
            <span className="block">+{lines.length - lineLimit} mục khác</span>
          )}
        </span>
      )}
    </span>
  );
}
