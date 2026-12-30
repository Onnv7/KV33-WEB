'use client';

import { useState } from 'react';
import { useDailyReport } from '../context/daily-report-context';
import { dateRange } from '../date-ranges';
import { useReportPage } from '../hooks/use-report-page';
import { reportService } from '../report.service';
import type {
  PendingFilter,
  PendingReport,
  Report,
  ReportFilter,
} from '../types/report.types';
import { PendingList } from './pending-list';
import { ReportConfirmation, type ReportRemoval } from './report-confirmation';
import { validRange } from './report-controls';
import { ReportDetail } from './report-detail';
import { ReportFormModal } from './report-form-modal';
import { ReportList } from './report-list';
import { ReportSummary } from './report-summary';
import { PenaltyFormModal } from './penalty-form-modal';
import { ReportWindowStatus } from './report-window-status';
import {
  scrollableTabRowClass,
  useActiveTabScroll,
} from './scrollable-tab-row';

const tabs = {
  pending: 'Chưa báo cáo',
  reported: 'Đã báo cáo',
  summary: 'Tổng hợp',
} as const;
type Tab = keyof typeof tabs;
const tabOrder = Object.keys(tabs) as Tab[];
type Dialog =
  | { kind: 'report'; row: PendingReport | Report }
  | { kind: 'detail'; row: Report }
  | { kind: 'penalty'; row: Report }
  | ReportRemoval;

export default function DailyReportScreen() {
  const {
    isAdmin,
    canWrite,
    windowClosed,
    resourceKey: key,
    refresh,
    officers,
  } = useDailyReport();
  const [activeTab, setActiveTab] = useState<Tab>('pending');
  const tabListRef = useActiveTabScroll<HTMLDivElement>(activeTab);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const pending = useReportPage<PendingReport, PendingFilter>(
    key,
    () => ({}),
    reportService.pending,
  );
  const reported = useReportPage<Report, ReportFilter>(
    key,
    () => dateRange('today'),
    reportService.list,
    validRange,
  );
  const close = () => setDialog(null);
  const saved = () => {
    close();
    refresh();
  };

  return (
    <section
      className={
        activeTab === 'summary'
          ? 'min-w-0 space-y-3'
          : 'flex h-full min-w-0 flex-col gap-3 [&>*]:shrink-0'
      }
    >
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <div
          ref={tabListRef}
          role="tablist"
          aria-label="Báo cáo ngày"
          className={`bg-muted inline-flex w-fit gap-1 rounded-lg p-1 ${scrollableTabRowClass}`}
        >
          {tabOrder.map((tab, index) => (
            <button
              key={tab}
              id={`report-tab-${tab}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              aria-controls={`report-panel-${tab}`}
              tabIndex={activeTab === tab ? 0 : -1}
              className={`shrink-0 rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition ${
                activeTab === tab
                  ? 'bg-card text-primary shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => setActiveTab(tab)}
              onKeyDown={(event) => {
                const last = tabOrder.length - 1;
                const destinations: Record<string, number> = {
                  ArrowLeft: index === 0 ? last : index - 1,
                  ArrowRight: index === last ? 0 : index + 1,
                  Home: 0,
                  End: last,
                };
                if (!Object.hasOwn(destinations, event.key)) return;
                const nextTab = tabOrder[destinations[event.key]];
                event.preventDefault();
                setActiveTab(nextTab);
                document.getElementById(`report-tab-${nextTab}`)?.focus();
              }}
            >
              {tabs[tab]}
              {tab === 'pending' &&
                pending.data &&
                ` (${pending.data.totalItems})`}
            </button>
          ))}
        </div>
        <ReportWindowStatus />
      </div>
      <div
        id="report-panel-pending"
        role="tabpanel"
        aria-labelledby="report-tab-pending"
        hidden={activeTab !== 'pending'}
        className="min-h-0 grow basis-0"
      >
        <PendingList
          list={pending}
          officers={officers}
          canWrite={canWrite && !windowClosed}
          onReport={(row) => setDialog({ kind: 'report', row })}
          onClearPostponed={(row) => setDialog({ kind: 'clear', row })}
        />
      </div>
      <div
        id="report-panel-reported"
        role="tabpanel"
        aria-labelledby="report-tab-reported"
        hidden={activeTab !== 'reported'}
        className="min-h-0 grow basis-0"
      >
        <ReportList
          resourceKey={key}
          list={reported}
          officers={officers}
          canWrite={canWrite}
          windowClosed={windowClosed}
          onDetail={(row) => setDialog({ kind: 'detail', row })}
          onEdit={(row) => setDialog({ kind: 'report', row })}
          onPenalty={(row) => setDialog({ kind: 'penalty', row })}
          onDelete={(row) => setDialog({ kind: 'delete', row })}
        />
      </div>
      <div
        id="report-panel-summary"
        role="tabpanel"
        aria-labelledby="report-tab-summary"
        hidden={activeTab !== 'summary'}
      >
        <ReportSummary resourceKey={key} officers={officers} />
      </div>
      {dialog?.kind === 'detail' && (
        <ReportDetail row={dialog.row} onClose={close} />
      )}
      {dialog?.kind === 'report' && canWrite && (
        <ReportFormModal
          row={dialog.row}
          disabled={windowClosed}
          onClose={close}
          onSaved={saved}
        />
      )}
      {dialog?.kind === 'penalty' && canWrite && (
        <PenaltyFormModal
          target={{
            inspectionId: dialog.row.id,
            facilityName: dialog.row.facility.name,
            address: dialog.row.facility.address,
            facilityValues: dialog.row.facilityValues,
            officerName: dialog.row.officerName,
            inspectionReportedOn: dialog.row.reportedOn,
            penalty: dialog.row.penalty,
          }}
          disabled={windowClosed || !dialog.row.canPenalize}
          onClose={close}
          onSaved={saved}
        />
      )}
      {(dialog?.kind === 'delete' || dialog?.kind === 'clear') && canWrite && (
        <ReportConfirmation
          action={dialog}
          isAdmin={isAdmin}
          disabled={windowClosed}
          onClose={close}
          onSaved={saved}
        />
      )}
    </section>
  );
}
