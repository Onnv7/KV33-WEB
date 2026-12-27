import type { SummaryFilter } from './types/report.types';
import { outreachApi } from './outreach.api';

export async function loadOutreachSummary(filters: SummaryFilter) {
  const { officer, ...rest } = filters;
  const data = await outreachApi.summary({
    ...rest,
    officerId: officer ?? filters.officerId,
  });
  return {
    ...data,
    facets: {
      field: [],
      industry: [],
      type: [],
      officer: data.byOfficer.map((row) => ({
        ...row,
        id: row.officerId ?? 'none',
        name: row.officerName ?? '',
      })),
      ward: data.byWard.map((row) => ({
        ...row,
        id: row.ward ?? 'none',
        name: row.ward ?? 'Chưa phân loại',
      })),
    },
  };
}
