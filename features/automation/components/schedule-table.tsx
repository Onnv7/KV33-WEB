'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { formatNotifyDate } from '@/features/notify/notify.constants';
import { RouteConstant } from '@/shared/constants/route.constant';
import { choiceClass, inputClass } from '@/shared/ui/form-classes';
import {
  cardNames,
  cardsById,
  cardTypes,
  expectedClock,
  timingText,
  weekdayLabels,
  weekdayOrder,
} from '../automation-graph';
import type {
  AutomationChain,
  AutomationNode,
  AutomationView,
  FixedTiming,
  InfoCard,
} from '../automation.types';
import { RunBadge } from './automation-card';

const headers = [
  'Việc',
  'Thuộc',
  'Giờ chạy',
  'Dự kiến hôm nay',
  'Lần gần nhất',
  'Kết quả',
  'Bật',
];

const cellClass = 'px-3 py-2 align-middle';

const ungroupedLabel = 'Chưa thuộc nhóm';

function depth(card: AutomationNode, drafts: Record<string, AutomationNode>) {
  const seen = new Set<string>();
  let current: AutomationNode | undefined = card;
  while (current?.timing.mode === 'after' && !seen.has(current.id)) {
    seen.add(current.id);
    current = drafts[current.timing.parentId];
  }
  return seen.size;
}

function sortRows(chains: AutomationChain[], cards: AutomationNode[]) {
  const drafts = cardsById(cards);
  const chained = [...chains]
    .sort((a, b) => a.name.localeCompare(b.name, 'vi'))
    .flatMap((chain) =>
      cards
        .filter((card) => card.chainId === chain.id)
        .sort((a, b) => depth(a, drafts) - depth(b, drafts))
        .map((card) => ({ card, chain })),
    );
  const standalone = cards
    .filter((card) => !chains.some((chain) => chain.id === card.chainId))
    .sort((a, b) => cardTypes.indexOf(a.type) - cardTypes.indexOf(b.type))
    .map((card) => ({ card, chain: undefined }));
  return [...chained, ...standalone];
}

function TimingEditor({
  name,
  timing,
  onChange,
}: {
  name: string;
  timing: FixedTiming;
  onChange: (timing: FixedTiming) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-32 shrink-0">
        <input
          type="time"
          aria-label={`Giờ chạy ${name}`}
          className={inputClass()}
          value={timing.time}
          onChange={(event) =>
            onChange({ ...timing, time: event.target.value })
          }
        />
      </div>
      <div className="flex gap-1">
        {weekdayOrder.map((day) => {
          const active = timing.weekdays.includes(day);
          return (
            <button
              key={day}
              type="button"
              aria-pressed={active}
              onClick={() =>
                onChange({
                  ...timing,
                  weekdays: active
                    ? timing.weekdays.filter((item) => item !== day)
                    : [...timing.weekdays, day],
                })
              }
              className={`h-8 min-w-9 rounded-lg border px-2 text-xs font-medium transition ${
                active
                  ? 'border-primary bg-primary text-white'
                  : 'border-border hover:bg-muted'
              }`}
            >
              {weekdayLabels[day]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ReadOnlyRow({ cells }: { cells: ReactNode[] }) {
  return (
    <tr className="hover:bg-muted/40 transition">
      {cells.map((cell, index) => (
        <td key={headers[index]} className={cellClass}>
          {cell}
        </td>
      ))}
    </tr>
  );
}

export function ScheduleTable({
  view,
  chains,
  cards,
  infoCards,
  selectedId,
  onSelect,
  onChangeCard,
}: {
  view: AutomationView;
  chains: AutomationChain[];
  cards: AutomationNode[];
  infoCards: InfoCard[];
  selectedId: string | null;
  onSelect: (cardId: string) => void;
  onChangeCard: (card: AutomationNode) => void;
}) {
  const drafts = cardsById(cards);
  const groupName = (info?: InfoCard) =>
    chains.find((chain) => chain.id === info?.chainId)?.name ?? ungroupedLabel;
  return (
    <section className="border-border bg-card overflow-hidden rounded-xl border">
      <h2 className="border-border border-b px-4 py-3 text-base font-semibold">
        Tất cả lịch
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-max border-collapse text-left text-sm">
          <thead>
            <tr className="bg-muted">
              {headers.map((header) => (
                <th
                  key={header}
                  className="text-muted-foreground px-3 py-2 text-xs font-semibold tracking-wide uppercase"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {sortRows(chains, cards).map(({ card, chain }) => {
              const name = cardNames[card.type];
              const run = view.runs.find((item) => item.type === card.type);
              const { timing } = card;
              return (
                <tr
                  key={card.id}
                  aria-selected={card.id === selectedId}
                  onClick={chain ? () => onSelect(card.id) : undefined}
                  className={`transition ${chain ? 'cursor-pointer' : ''} ${
                    card.id === selectedId
                      ? 'bg-primary/10'
                      : 'hover:bg-muted/40'
                  }`}
                >
                  <td className={cellClass}>
                    <button
                      type="button"
                      className="text-left font-medium hover:underline"
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelect(card.id);
                      }}
                    >
                      {name}
                    </button>
                  </td>
                  <td className={cellClass}>{chain?.name ?? ungroupedLabel}</td>
                  <td className={cellClass}>
                    {!chain && timing.mode === 'fixed' ? (
                      <TimingEditor
                        name={name}
                        timing={timing}
                        onChange={(value) =>
                          onChangeCard({ ...card, timing: value })
                        }
                      />
                    ) : (
                      timingText(card, drafts)
                    )}
                  </td>
                  <td className={cellClass}>
                    {expectedClock(view.expected[card.type]) || '—'}
                  </td>
                  <td className={cellClass}>
                    {formatNotifyDate(run?.startedAt ?? null)}
                  </td>
                  <td className={cellClass}>
                    <RunBadge run={run} today={view.today} />
                  </td>
                  <td className={cellClass}>
                    <input
                      type="checkbox"
                      aria-label={`Bật ${name}`}
                      className={choiceClass}
                      checked={card.enabled}
                      disabled={Boolean(chain)}
                      onChange={(event) =>
                        onChangeCard({
                          ...card,
                          enabled: event.target.checked,
                        })
                      }
                    />
                  </td>
                </tr>
              );
            })}
            {view.reminders.map((reminder) => (
              <ReadOnlyRow
                key={reminder.kind}
                cells={[
                  <div key="name">
                    <p className="font-medium">{reminder.label}</p>
                    <Link
                      href={RouteConstant.dashboard.notify.zaloConfiguration}
                      className="text-primary text-xs font-medium hover:underline"
                    >
                      Cấu hình Zalo
                    </Link>
                  </div>,
                  groupName(
                    infoCards.find(
                      (item) => item.key === `zalo_${reminder.kind}`,
                    ),
                  ),
                  reminder.times.join(', ') || '—',
                  '—',
                  reminder.lastSentOn?.split('-').reverse().join('/') ?? '—',
                  '—',
                  `${reminder.enabledCount} người`,
                ]}
              />
            ))}
            {view.systemJobs.map((job) => (
              <ReadOnlyRow
                key={job.name}
                cells={[
                  <div key="name" className="max-w-xs">
                    <p className="font-medium">{job.name}</p>
                    <p className="text-muted-foreground text-xs">
                      {job.description}
                    </p>
                  </div>,
                  groupName(infoCards.find((item) => item.label === job.name)),
                  job.schedule,
                  '—',
                  '—',
                  '—',
                  '—',
                ]}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
