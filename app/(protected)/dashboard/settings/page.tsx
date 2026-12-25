import { redirect } from 'next/navigation';
import { RouteConstant } from '@/shared/constants/route.constant';

export default function SettingsPage() {
  redirect(RouteConstant.dashboard.settings.dailyReport);
}
