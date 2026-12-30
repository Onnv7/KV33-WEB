'use client';

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { accountApi } from '@/features/account/account.api';
import { useAuth } from '@/features/auth/context/use-auth';
import { Role } from '@/shared/constants/enum.constant';
import { useResource } from '@/shared/hooks/use-resource';
import type { OfficerResource } from '../components/report-controls';
import { useReportWindow } from '../hooks/use-report-window';
import type { ReportWindow } from '../types/report.types';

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
  reportWindow: { data?: ReportWindow; error: boolean };
};

const DailyReportContext = createContext<DailyReportContextValue | null>(null);

export function useDailyReport() {
  const context = useContext(DailyReportContext);
  if (!context) throw new Error('DailyReportProvider is missing');
  return context;
}

export function DailyReportProvider({ children }: { children: ReactNode }) {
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
  const canWriteOutreach = canWrite;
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
    >
      {children}
    </DailyReportState>
  );
}

function DailyReportState({
  children,
  accountId,
  isAdmin,
  canWrite,
  canWriteOutreach,
  canFilterOfficers,
}: {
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
    reportWindow: windowResource,
  };
  return (
    <DailyReportContext.Provider value={value}>
      {children}
    </DailyReportContext.Provider>
  );
}
