'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { accountApi } from '@/features/account/account.api';
import { useAuth } from '@/features/auth/context/use-auth';
import { Role } from '@/shared/constants/enum.constant';
import { RouteConstant } from '@/shared/constants/route.constant';
import { useResource } from '@/shared/hooks/use-resource';
import { dateRange } from '../date-ranges';
import { useReportPage } from '../hooks/use-report-page';
import { useReportWindow } from '../hooks/use-report-window';
import { reportService } from '../report.service';
import type {
  PendingFilter,
  PendingReport,
  Report,
  ReportFilter,
} from '../types/report.types';
import { PendingList } from './pending-list';
import { ReportConfirmation, type ReportRemoval } from './report-confirmation';
import { secondaryButton, validRange } from './report-controls';
import { ReportDetail } from './report-detail';
import { ReportFormModal } from './report-form-modal';
import { ReportList } from './report-list';
import { ReportSummary } from './report-summary';
import { WindowBar } from './report-window';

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
  | ReportRemoval;

export default function DailyReportScreen() {
  const { user, isLoading } = useAuth();
  if (isLoading)
    return (
      <p role="status" className="text-sm">
        Đang tải tài khoản…
      </p>
    );
  const role = user?.role;
  const isAdmin = role === Role.ADMIN;
  const canWrite = isAdmin || role === Role.INSPECTION_OFFICER;
  const canFilterOfficers =
    isAdmin || role === Role.LEADER || role === Role.DEPUTY;
  if (!user || (!canWrite && !canFilterOfficers)) {
    return <p className="text-sm">Bạn không có quyền xem báo cáo ngày.</p>;
  }
  return (
    <DailyReport
      key={`${user.accountId}:${role}`}
      accountId={user.accountId}
      isAdmin={isAdmin}
      canWrite={canWrite}
      canFilterOfficers={canFilterOfficers}
    />
  );
}

function DailyReport({
  accountId,
  isAdmin,
  canWrite,
  canFilterOfficers,
}: {
  accountId: string;
  isAdmin: boolean;
  canWrite: boolean;
  canFilterOfficers: boolean;
}) {
  const [activeTab, setActiveTab] = useState<Tab>('pending');
  const [version, setVersion] = useState(0);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const refresh = useCallback(() => setVersion((current) => current + 1), []);
  const key = `${accountId}:${version}`;
  const windowResource = useReportWindow(key, refresh);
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
  const officerResource = useResource(
    canFilterOfficers ? `report-officers:${accountId}` : null,
    accountApi.getOfficers,
  );
  const officers = canFilterOfficers ? officerResource : undefined;
  const close = () => setDialog(null);
  const saved = () => {
    close();
    refresh();
  };
  const windowClosed = !isAdmin && windowResource.data?.isOpen === false;

  return (
    <section
      className={
        activeTab === 'summary'
          ? 'min-w-0 space-y-3'
          : 'flex h-full min-w-0 flex-col gap-3 [&>*]:shrink-0'
      }
    >
      <h1 className="text-2xl font-bold">Báo cáo ngày</h1>
      <WindowBar
        data={windowResource.data}
        error={windowResource.error}
        refresh={refresh}
      >
        {isAdmin && (
          <Link
            href={RouteConstant.dashboard.settings.dailyReport}
            className={secondaryButton}
          >
            Cài đặt giờ nhập
          </Link>
        )}
      </WindowBar>
      <div
        role="tablist"
        aria-label="Báo cáo ngày"
        className="border-border flex flex-wrap gap-1 border-b"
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
            className={`border-b-2 px-3 py-2 text-sm font-medium transition ${
              activeTab === tab
                ? 'border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground border-transparent'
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
          list={reported}
          officers={officers}
          canWrite={canWrite}
          windowClosed={windowClosed}
          onDetail={(row) => setDialog({ kind: 'detail', row })}
          onEdit={(row) => setDialog({ kind: 'report', row })}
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
