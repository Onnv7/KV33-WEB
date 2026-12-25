import { useResource } from '@/shared/hooks/use-resource';
import { reportService } from '../report.service';
import type { SummaryFilter } from '../types/report.types';

export function useReportSummary(key: string | null, filter: SummaryFilter) {
  return useResource(key === null ? null : JSON.stringify([key, filter]), () =>
    reportService.summary(filter),
  );
}
