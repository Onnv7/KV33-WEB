import { useEffect } from 'react';
import { useResource } from '@/shared/hooks/use-resource';
import { nextVietnamMidnight } from '../date-ranges';
import { reportService } from '../report.service';

export function useReportWindow(key: string, refresh: () => void) {
  const resource = useResource(key, reportService.window);
  const nextChangeAt = resource.data?.nextChangeAt;
  const failed = resource.error;

  useEffect(() => {
    if (nextChangeAt === null && !failed) return;
    const now = new Date();
    const boundary = nextChangeAt ? Date.parse(nextChangeAt) : Number.NaN;
    const midnight = nextVietnamMidnight(now);
    const next = Number.isFinite(boundary)
      ? Math.min(
          boundary > now.getTime() ? boundary : now.getTime() + 30_000,
          midnight,
        )
      : failed
        ? Math.min(now.getTime() + 30_000, midnight)
        : midnight;
    const timer = window.setTimeout(refresh, next - now.getTime() + 150);
    return () => window.clearTimeout(timer);
  }, [nextChangeAt, failed, refresh]);

  return resource;
}
