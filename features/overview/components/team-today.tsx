import { ClipboardCheck, Gavel, Megaphone } from 'lucide-react';
import { RouteConstant } from '@/shared/constants/route.constant';
import { Badge } from '@/shared/ui/badge';
import { DataTable, type ColumnDef } from '@/shared/ui/data-table';
import { officerProgressChart, trendChart } from '../overview-charts';
import type { OverviewOfficerRow, OverviewView } from '../types/overview.types';
import { ChartPair, OverviewChart } from './overview-chart';
import { StatTiles } from './stat-tiles';

const numberCell =
  (key: 'managed' | 'dueToday' | 'reportedToday' | 'overdue') =>
  (row: OverviewOfficerRow) =>
    row[key].toLocaleString('vi-VN');

const officerColumns: ColumnDef<OverviewOfficerRow>[] = [
  { id: 'name', header: 'Cán bộ', accessorKey: 'name' },
  {
    id: 'managed',
    header: 'Cơ sở quản lý',
    align: 'right',
    cell: numberCell('managed'),
  },
  {
    id: 'dueToday',
    header: 'Đến hạn hôm nay',
    align: 'right',
    cell: numberCell('dueToday'),
  },
  {
    id: 'reportedToday',
    header: 'Đã báo cáo hôm nay',
    align: 'right',
    cell: numberCell('reportedToday'),
  },
  {
    id: 'overdue',
    header: 'Quá hạn',
    align: 'right',
    cell: (row) =>
      row.overdue > 0 ? (
        <Badge tone="red">{row.overdue.toLocaleString('vi-VN')}</Badge>
      ) : (
        '0'
      ),
  },
  {
    id: 'figuresToday',
    header: 'Số liệu hôm nay',
    align: 'center',
    cell: (row) =>
      row.figuresToday ? (
        <Badge tone="emerald">Đã nhập</Badge>
      ) : (
        <Badge tone="amber">Chưa nhập</Badge>
      ),
  },
];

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
        <OverviewChart dataset={officerProgressChart(team.officers)} />
        <OverviewChart dataset={trendChart(team.trend, today)} />
      </ChartPair>
      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Tình hình theo cán bộ</h2>
        <div className="h-80">
          <DataTable
            tableId="overview-team-officers"
            columns={officerColumns}
            data={team.officers}
            getRowId={(row) => row.accountId}
            emptyMessage="Chưa có cán bộ"
          />
        </div>
      </section>
    </div>
  );
}
