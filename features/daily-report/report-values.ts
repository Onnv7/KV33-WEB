import type { ReportAgency } from './types/report.types';

export function yesNo(value: boolean | null) {
  return value ? 'Có' : 'Không';
}

export function reportText(value?: string | null) {
  return value?.trim() ? value : 'Không';
}

export function agencyNames(agencies: ReportAgency[]) {
  return reportText(agencies.map(({ name }) => name).join(', '));
}
