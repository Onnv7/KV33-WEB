'use client';

import { useState } from 'react';
import { FiguresEntry } from './figures-entry';
import { FiguresSummary } from './figures-summary';
import { ReportWindowStatus } from './report-window-status';
import {
  scrollableTabRowClass,
  useActiveTabScroll,
} from './scrollable-tab-row';

const tabs = ['entry', 'summary'] as const;
type Tab = (typeof tabs)[number];
const tabLabels: Record<Tab, string> = {
  entry: 'Nhập theo ngày',
  summary: 'Tổng hợp',
};

export default function FiguresScreen() {
  const [tab, setTab] = useState<Tab>('entry');
  const tabListRef = useActiveTabScroll<HTMLDivElement>(tab);
  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col gap-3">
      <div>
        <h2 className="text-lg font-semibold">Số liệu ngày</h2>
        <p className="text-muted-foreground text-sm">
          Nhập hoặc sửa trực tiếp trong bảng rồi bấm <strong>Lưu</strong>. Dòng
          để trống được bỏ qua.
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <div
          ref={tabListRef}
          role="tablist"
          aria-label="Số liệu ngày"
          className={`bg-muted inline-flex w-fit gap-1 rounded-lg p-1 ${scrollableTabRowClass}`}
        >
          {tabs.map((item, index) => (
            <button
              key={item}
              id={`figures-tab-${item}`}
              type="button"
              role="tab"
              aria-selected={tab === item}
              aria-controls={`figures-panel-${item}`}
              tabIndex={tab === item ? 0 : -1}
              className={`shrink-0 rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition ${tab === item ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setTab(item)}
              onKeyDown={(event) => {
                const destinations: Record<string, number> = {
                  ArrowRight: (index + 1) % tabs.length,
                  ArrowLeft: (index + tabs.length - 1) % tabs.length,
                  Home: 0,
                  End: tabs.length - 1,
                };
                if (!Object.hasOwn(destinations, event.key)) return;
                event.preventDefault();
                const next = tabs[destinations[event.key]];
                setTab(next);
                document.getElementById(`figures-tab-${next}`)?.focus();
              }}
            >
              {tabLabels[item]}
            </button>
          ))}
        </div>
        <ReportWindowStatus />
      </div>
      <div
        id="figures-panel-entry"
        role="tabpanel"
        aria-labelledby="figures-tab-entry"
        hidden={tab !== 'entry'}
        className="min-h-0 grow basis-0"
      >
        <FiguresEntry />
      </div>
      <div
        id="figures-panel-summary"
        role="tabpanel"
        aria-labelledby="figures-tab-summary"
        hidden={tab !== 'summary'}
        className="min-h-0 grow basis-0 overflow-auto"
      >
        {tab === 'summary' && <FiguresSummary />}
      </div>
    </div>
  );
}
