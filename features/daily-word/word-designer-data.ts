import type {
  Filter,
  Outline,
  OutlineSegment,
  OutlineTable,
  PlaceholderSource,
  Source,
  SourceId,
  TableSource,
} from './types/daily-word.types';

export type WordSelection = { kind: 'key' | 'table'; name: string };

export function countGeneratedRows(table: OutlineTable) {
  return table.rows.filter((row) => row.generated).length;
}

export function indexOutline(outline: Outline | undefined) {
  const keys = new Map<string, { value: string; context: OutlineSegment[] }>();
  const tables = new Map<string, OutlineTable>();

  function indexSegments(segments: OutlineSegment[]) {
    for (const segment of segments) {
      if ('key' in segment && !keys.has(segment.key)) {
        keys.set(segment.key, { value: segment.value, context: segments });
      }
    }
  }

  for (const block of outline?.blocks ?? []) {
    if (block.kind === 'paragraph') indexSegments(block.segments);
    else {
      if (block.key !== null && !tables.has(block.key)) {
        tables.set(block.key, block);
      }
      for (const row of block.rows) {
        for (const cell of row.cells) indexSegments(cell);
      }
    }
  }

  return { keys, tables };
}

const sourceLabels: Record<SourceId, string> = {
  inspection: 'Kiểm tra',
  penalty: 'Xử phạt',
  outreach: 'Tuyên truyền',
  figures: 'Số liệu',
};

function sourceSummary(
  value: { source: SourceId; filters: Filter[] },
  source?: Source,
) {
  const count = value.filters.length;
  return [
    source?.label ?? sourceLabels[value.source],
    count ? `${count} bộ lọc` : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

export function summarizePlaceholder(
  value: PlaceholderSource | undefined,
  sources: Source[],
) {
  if (!value) return 'Chưa thiết lập';
  if (value.kind === 'date')
    return value.format === 'previous'
      ? 'Ngày trước ngày báo cáo'
      : 'Ngày báo cáo';
  if (value.kind === 'text')
    return value.text.trim()
      ? `Chữ cố định: ${value.text.trim().replace(/\s+/g, ' ')}`
      : 'Chữ cố định';

  const source = sources.find(({ id }) => id === value.source);
  const summary = sourceSummary(value, source);
  if (value.kind === 'count') return `Đếm · ${summary}`;
  if (value.kind === 'list') return `Danh sách · ${summary}`;

  const field = source?.fields.find(({ id }) => id === value.fieldId);
  return [field ? `Tổng ${field.label}` : 'Tổng', summary].join(' · ');
}

export function summarizeTable(
  value: TableSource | undefined,
  sources: Source[],
) {
  if (!value) return 'Chưa thiết lập';
  return `Danh sách · ${sourceSummary(
    value,
    sources.find(({ id }) => id === value.source),
  )}`;
}
