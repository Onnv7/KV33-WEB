'use client';

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { accountApi } from '@/features/account/account.api';
import { useAuth } from '@/features/auth/context/use-auth';
import { Role } from '@/shared/constants/enum.constant';
import { RouteConstant } from '@/shared/constants/route.constant';
import { useResource } from '@/shared/hooks/use-resource';
import {
  secondaryButton,
  type OfficerResource,
} from '../components/report-controls';
import { WindowBar } from '../components/report-window';
import { useReportWindow } from '../hooks/use-report-window';

type DailyReportContextValue = {
  accountId: string;
  isAdmin: boolean;
  canWrite: boolean;
  canWriteOutreach: boolean;
  canFilterOfficers: boolean;
  windowClosed: boolean;
  resourceKey: string;
  refresh: () => void;
  officers?: OfficerResource;
};

const DailyReportContext = createContext<DailyReportContextValue | null>(null);

export function useDailyReport() {
  const context = useContext(DailyReportContext);
  if (!context) throw new Error('DailyReportProvider is missing');
  return context;
}

export function DailyReportProvider({
  nav,
  children,
}: {
  nav: ReactNode;
  children: ReactNode;
}) {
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
  const canWriteOutreach = canWrite || role === Role.FIREFIGHTING_OFFICER;
  const canFilterOfficers =
    isAdmin || role === Role.LEADER || role === Role.DEPUTY;
  if (!user || (!canWriteOutreach && !canFilterOfficers))
    return <p className="text-sm">Bạn không có quyền xem báo cáo ngày.</p>;
  return (
    <DailyReportState
      key={`${user.accountId}:${role}`}
      accountId={user.accountId}
      isAdmin={isAdmin}
      canWrite={canWrite}
      canWriteOutreach={canWriteOutreach}
      canFilterOfficers={canFilterOfficers}
      nav={nav}
    >
      {children}
    </DailyReportState>
  );
}

function DailyReportState({
  nav,
  children,
  accountId,
  isAdmin,
  canWrite,
  canWriteOutreach,
  canFilterOfficers,
}: {
  nav: ReactNode;
  children: ReactNode;
  accountId: string;
  isAdmin: boolean;
  canWrite: boolean;
  canWriteOutreach: boolean;
  canFilterOfficers: boolean;
}) {
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((current) => current + 1), []);
  const resourceKey = `${accountId}:${version}`;
  const windowResource = useReportWindow(resourceKey, refresh);
  const officerResource = useResource(
    canFilterOfficers ? `report-officers:${accountId}` : null,
    accountApi.getOfficers,
  );
  const value = {
    accountId,
    isAdmin,
    canWrite,
    canWriteOutreach,
    canFilterOfficers,
    windowClosed: !isAdmin && windowResource.data?.isOpen === false,
    resourceKey,
    refresh,
    officers: canFilterOfficers ? officerResource : undefined,
  };
  return (
    <DailyReportContext.Provider value={value}>
      <div className="border-border flex min-w-0 shrink-0 flex-col justify-between gap-x-4 gap-y-1 border-b sm:flex-row sm:flex-wrap sm:items-end">
        <div className="border-border max-w-full min-w-0 border-b sm:border-b-0">
          {nav}
        </div>
        <WindowBar
          compact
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
      </div>
      {children}
    </DailyReportContext.Provider>
  );
}
