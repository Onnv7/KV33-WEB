import Link from 'next/link';
import { RouteConstant } from '@/shared/constants/route.constant';

export function ScheduleHint() {
  return (
    <p className="text-muted-foreground text-sm">
      Giờ chạy đặt trong{' '}
      <Link
        className="text-primary font-medium hover:underline"
        href={RouteConstant.dashboard.settings.jobs}
      >
        Lịch chạy tự động
      </Link>
    </p>
  );
}
