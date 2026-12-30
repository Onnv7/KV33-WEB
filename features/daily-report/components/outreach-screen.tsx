'use client';

import { useState } from 'react';
import { useResource } from '@/shared/hooks/use-resource';
import { useDailyReport } from '../context/daily-report-context';
import { dateRange } from '../date-ranges';
import { useReportPage } from '../hooks/use-report-page';
import { outreachApi } from '../outreach.api';
import type { Outreach, OutreachFilter } from '../types/outreach.types';
import { validRange } from './report-controls';
import { OutreachList } from './outreach-list';
import { OutreachFormModal } from './outreach-form-modal';
import { OutreachRemoval } from './outreach-removal';
import { OutreachSummary } from './outreach-summary';
import { ReportWindowStatus } from './report-window-status';
import {
  scrollableTabRowClass,
  useActiveTabScroll,
} from './scrollable-tab-row';

const tabs = ['list', 'summary'] as const;
type Tab = (typeof tabs)[number];

export default function OutreachScreen() {
  const context = useDailyReport();
  const officers = useResource(
    context.canFilterOfficers ? `outreach-officers:${context.accountId}` : null,
    outreachApi.officers,
  );
  const [tab, setTab] = useState<Tab>('list');
  const tabListRef = useActiveTabScroll<HTMLDivElement>(tab);
  const [dialog, setDialog] = useState<
    | { kind: 'form'; target?: Outreach }
    | { kind: 'delete'; row: Outreach }
    | null
  >(null);
  const list = useReportPage<Outreach, OutreachFilter>(
    context.resourceKey,
    () => dateRange('today'),
    outreachApi.list,
    validRange,
  );
  const saved = () => {
    setDialog(null);
    context.refresh();
  };
  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col gap-3">
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <div
          ref={tabListRef}
          role="tablist"
          aria-label="Tuyên truyền"
          className={`bg-muted inline-flex w-fit gap-1 rounded-lg p-1 ${scrollableTabRowClass}`}
        >
          {tabs.map((item, index) => (
            <button
              key={item}
              id={`outreach-tab-${item}`}
              type="button"
              role="tab"
              aria-selected={tab === item}
              aria-controls={`outreach-panel-${item}`}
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
                document.getElementById(`outreach-tab-${next}`)?.focus();
              }}
            >
              {item === 'list' ? 'Danh sách' : 'Tổng hợp'}
            </button>
          ))}
        </div>
        <ReportWindowStatus />
      </div>
      <div
        id="outreach-panel-list"
        role="tabpanel"
        aria-labelledby="outreach-tab-list"
        hidden={tab !== 'list'}
        className="min-h-0 grow basis-0"
      >
        <OutreachList
          list={list}
          resourceKey={context.resourceKey}
          officers={context.canFilterOfficers ? officers : undefined}
          isAdmin={context.isAdmin}
          canWrite={context.canWriteOutreach}
          windowClosed={context.windowClosed}
          onAdd={() => setDialog({ kind: 'form' })}
          onEdit={(row) => setDialog({ kind: 'form', target: row })}
          onDelete={(row) => setDialog({ kind: 'delete', row })}
        />
      </div>
      <div
        id="outreach-panel-summary"
        role="tabpanel"
        aria-labelledby="outreach-tab-summary"
        hidden={tab !== 'summary'}
      >
        <OutreachSummary
          resourceKey={context.resourceKey}
          officers={context.canFilterOfficers ? officers : undefined}
        />
      </div>
      {dialog?.kind === 'form' && context.canWriteOutreach && (
        <OutreachFormModal
          target={dialog.target}
          officers={context.canFilterOfficers ? officers : undefined}
          disabled={context.windowClosed}
          onClose={() => setDialog(null)}
          onSaved={saved}
        />
      )}
      {dialog?.kind === 'delete' && context.canWriteOutreach && (
        <OutreachRemoval
          row={dialog.row}
          disabled={context.windowClosed}
          onClose={() => setDialog(null)}
          onSaved={saved}
        />
      )}
    </div>
  );
}
