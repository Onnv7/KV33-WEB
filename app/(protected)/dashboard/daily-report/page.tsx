import { redirect } from 'next/navigation';
import { RouteConstant } from '@/shared/constants/route.constant';

export default function DailyReportPage() {
  redirect(RouteConstant.dashboard.dailyReport.inspections);
}
