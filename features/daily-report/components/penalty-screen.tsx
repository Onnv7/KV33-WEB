'use client';

import { useState } from 'react';
import { useDailyReport } from '../context/daily-report-context';
import { dateRange } from '../date-ranges';
import { useReportPage } from '../hooks/use-report-page';
import { penaltyApi } from '../penalty.api';
import type { Penalty, PenaltyFilter } from '../types/penalty.types';
import { validRange } from './report-controls';
import { PenaltyList } from './penalty-list';
import { PenaltyFormModal, type PenaltyTarget } from './penalty-form-modal';
import { PenaltyRemoval } from './penalty-removal';
import { PenaltySummary } from './penalty-summary';
import { ReportWindowStatus } from './report-window-status';
import {
  scrollableTabRowClass,
  useActiveTabScroll,
} from './scrollable-tab-row';

const tabs = ['list', 'summary'] as const;
type Tab = (typeof tabs)[number];

export default function PenaltyScreen() {
  const context = useDailyReport();
  const [tab, setTab] = useState<Tab>('list');
  const tabListRef = useActiveTabScroll<HTMLDivElement>(tab);
  const [dialog, setDialog] = useState<
    | { kind: 'form'; target?: PenaltyTarget }
    | { kind: 'delete'; row: Penalty }
    | null
  >(null);
  const list = useReportPage<Penalty, PenaltyFilter>(
    context.resourceKey,
    () => dateRange('today'),
    penaltyApi.list,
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
          aria-label="Xử phạt vi phạm"
          className={`bg-muted inline-flex w-fit gap-1 rounded-lg p-1 ${scrollableTabRowClass}`}
        >
          {tabs.map((item, index) => (
            <button
              key={item}
              id={`penalty-tab-${item}`}
              type="button"
              role="tab"
              aria-selected={tab === item}
              aria-controls={`penalty-panel-${item}`}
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
                document.getElementById(`penalty-tab-${next}`)?.focus();
              }}
            >
              {item === 'list' ? 'Danh sách' : 'Tổng hợp'}
            </button>
          ))}
        </div>
        <ReportWindowStatus />
      </div>
      <div
        id="penalty-panel-list"
        role="tabpanel"
        aria-labelledby="penalty-tab-list"
        hidden={tab !== 'list'}
        className="min-h-0 grow basis-0"
      >
        <PenaltyList
          list={list}
          resourceKey={context.resourceKey}
          officers={context.officers}
          isAdmin={context.isAdmin}
          canWrite={context.canWrite}
          windowClosed={context.windowClosed}
          onAdd={() => setDialog({ kind: 'form' })}
          onEdit={(row) =>
            setDialog({
              kind: 'form',
              target: {
                inspectionId: row.inspectionId,
                facilityName: row.facility.name,
                address: row.facility.address,
                facilityValues: row.facilityValues,
                officerName: row.officerName,
                inspectionReportedOn: row.inspectionReportedOn,
                penalty: row,
              },
            })
          }
          onDelete={(row) => setDialog({ kind: 'delete', row })}
        />
      </div>
      <div
        id="penalty-panel-summary"
        role="tabpanel"
        aria-labelledby="penalty-tab-summary"
        hidden={tab !== 'summary'}
      >
        <PenaltySummary
          resourceKey={context.resourceKey}
          officers={context.officers}
        />
      </div>
      {dialog?.kind === 'form' && context.canWrite && (
        <PenaltyFormModal
          target={dialog.target}
          disabled={context.windowClosed}
          onClose={() => setDialog(null)}
          onSaved={saved}
        />
      )}
      {dialog?.kind === 'delete' && context.canWrite && (
        <PenaltyRemoval
          row={dialog.row}
          disabled={context.windowClosed}
          onClose={() => setDialog(null)}
          onSaved={saved}
        />
      )}
    </div>
  );
}
