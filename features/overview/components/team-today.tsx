import { ClipboardCheck, Gavel, Megaphone } from 'lucide-react';
import { RouteConstant } from '@/shared/constants/route.constant';
import { trendChart } from '../overview-charts';
import type { OverviewView } from '../types/overview.types';
import { ChartPair, OverviewChart } from './overview-chart';
import { OfficerProgress } from './officer-progress';
import { OfficerStats } from './officer-stats';
import { StatTiles } from './stat-tiles';

export function TeamToday({
  today,
  team,
}: {
  today: string;
  team: NonNullable<OverviewView['team']>;
}) {
  const routes = RouteConstant.dashboard.dailyReport;
  return (
    <div className="space-y-3">
      <StatTiles
        tiles={[
          {
            id: 'inspected',
            label: 'Kiểm tra trong tháng',
            value: team.month.inspected,
            icon: ClipboardCheck,
            tone: 'bg-sky-50 text-sky-900',
            href: routes.inspections,
          },
          {
            id: 'penalties',
            label: 'Xử phạt trong tháng',
            value: team.month.penalties,
            icon: Gavel,
            tone: 'bg-red-50 text-red-900',
            href: routes.penalties,
          },
          {
            id: 'outreach',
            label: 'Tuyên truyền trong tháng',
            value: team.month.outreach,
            icon: Megaphone,
            tone: 'bg-emerald-50 text-emerald-900',
            href: routes.outreach,
          },
        ]}
      />
      <ChartPair>
        <OfficerProgress officers={team.officers} />
        <OverviewChart dataset={trendChart(team.trend, today)} />
      </ChartPair>
      <OfficerStats today={today} />
    </div>
  );
}
