'use client';

import { LoadError } from '@/features/daily-report/components/report-controls';
import { useResource } from '@/shared/hooks/use-resource';
import LoadingOverlay from '@/shared/ui/loading-overlay';
import { getOverview } from '../overview.api';
import type { OverviewView } from '../types/overview.types';
import { AdminPanel } from './admin-panel';
import { OfficerToday } from './officer-today';
import { OverviewHeader } from './overview-header';
import { TeamToday } from './team-today';

function managedCount(view: OverviewView) {
  if (view.officer) return view.officer.counts.managed;
  return (view.team?.officers ?? []).reduce(
    (sum, officer) => sum + officer.managed,
    0,
  );
}

export default function OverviewScreen() {
  const { data, error, loading, retry } = useResource('overview', getOverview);

  if (error)
    return (
      <div className="border-border bg-card rounded-xl border p-3">
        <LoadError retry={retry}>Không tải được dữ liệu tổng quan.</LoadError>
      </div>
    );

  if (!data)
    return <LoadingOverlay isLoading={loading} text="Đang tải tổng quan..." />;

  return (
    <div className="space-y-4">
      <OverviewHeader
        today={data.today}
        batch={data.batch}
        reportWindow={data.reportWindow}
        managed={managedCount(data)}
        managedLabel={data.officer ? 'Cơ sở bạn quản lý' : 'Cơ sở toàn đội'}
      />
      {data.officer && (
        <OfficerToday today={data.today} officer={data.officer} />
      )}
      {data.team && <TeamToday today={data.today} team={data.team} />}
      {data.admin && <AdminPanel admin={data.admin} />}
    </div>
  );
}
