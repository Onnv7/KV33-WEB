import type {
  NumberFormat,
  PlaceholderSource,
  Source,
} from '../types/daily-word.types';
import { FilterEditor } from './filter-editor';
import { WordInput, WordSelect, WordTextarea } from './word-fields';

const kinds = [
  { value: 'date', label: 'Ngày' },
  { value: 'text', label: 'Chữ cố định' },
  { value: 'count', label: 'Đếm số dòng' },
  { value: 'sum', label: 'Tổng một cột' },
  { value: 'list', label: 'Danh sách đoạn văn' },
] satisfies { value: PlaceholderSource['kind']; label: string }[];

const formats = [
  { value: 'plain', label: 'Như nhập' },
  { value: 'pad2', label: '2 chữ số' },
  { value: 'thousands', label: 'Có dấu chấm' },
  { value: 'money', label: 'Tiền VNĐ' },
] satisfies { value: NumberFormat; label: string }[];

function numericFields(source: Source | undefined) {
  return (source?.fields ?? []).filter(
    ({ type }) => type === 'number' || type === 'money',
  );
}

export function initialPlaceholder(
  kind: PlaceholderSource['kind'],
  source: Source | undefined,
): PlaceholderSource {
  const sourceId = source?.id ?? 'inspection';
  switch (kind) {
    case 'date':
      return { kind, format: 'report' };
    case 'text':
      return { kind, text: '' };
    case 'count':
      return { kind, source: sourceId, filters: [], format: 'plain' };
    case 'sum':
      return {
        kind,
        source: sourceId,
        filters: [],
        format: 'plain',
        fieldId: numericFields(source)[0]?.id ?? '',
      };
    case 'list':
      return {
        kind,
        source: sourceId,
        filters: [],
        item: '',
        fallbackItem: null,
        separator: ', ',
        lastSeparator: ' và ',
        empty: 'Không.',
      };
  }
}

function ListFields({
  fields,
  value,
  onChange,
}: {
  fields: Source['fields'];
  value: Extract<PlaceholderSource, { kind: 'list' }>;
  onChange: (value: PlaceholderSource) => void;
}) {
  const fallback = value.fallbackItem;
  return (
    <>
      <WordTextarea
        label="Mẫu mỗi dòng"
        value={value.item}
        onChange={(item) => onChange({ ...value, item })}
        fields={fields}
        rowNumber
      />
      <details className="border-border rounded-lg border">
        <summary className="text-foreground hover:bg-muted cursor-pointer rounded-lg px-3 py-2 text-sm font-medium">
          Nâng cao
        </summary>
        <div className="space-y-3 px-3 pb-3">
          <WordSelect
            label="Khi cột sau bằng 0 thì dùng mẫu"
            value={fallback?.whenZero ?? ''}
            options={[
              { value: '', label: 'Không dùng mẫu khác' },
              ...fields.map(({ label }) => ({ value: label, label })),
            ]}
            onChange={(whenZero) =>
              onChange({
                ...value,
                fallbackItem: whenZero
                  ? { whenZero, item: fallback?.item ?? '' }
                  : null,
              })
            }
            search
          />
          {fallback && (
            <WordTextarea
              label="Mẫu khi cột bằng 0"
              value={fallback.item}
              onChange={(item) =>
                onChange({ ...value, fallbackItem: { ...fallback, item } })
              }
              fields={fields}
              rowNumber
            />
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <WordInput
              label="Ngăn cách"
              value={value.separator}
              onChange={(separator) => onChange({ ...value, separator })}
            />
            <WordInput
              label="Ngăn cách cuối"
              value={value.lastSeparator}
              onChange={(lastSeparator) =>
                onChange({ ...value, lastSeparator })
              }
            />
            <WordInput
              label="Khi không có dòng"
              value={value.empty}
              onChange={(empty) => onChange({ ...value, empty })}
            />
          </div>
        </div>
      </details>
    </>
  );
}

export function PlaceholderEditor({
  sources,
  value,
  onChange,
}: {
  sources: Source[];
  value: PlaceholderSource;
  onChange: (value: PlaceholderSource) => void;
}) {
  const source =
    'source' in value
      ? sources.find(({ id }) => id === value.source)
      : undefined;
  const fields = source?.fields ?? [];
  return (
    <div className="min-w-0 space-y-3">
      <WordSelect
        label="Loại"
        value={value.kind}
        options={kinds}
        onChange={(kind) => {
          if (kind !== value.kind)
            onChange(initialPlaceholder(kind, source ?? sources[0]));
        }}
      />
      {value.kind === 'date' && (
        <WordSelect
          label="Định dạng"
          value={value.format}
          options={[
            { value: 'report', label: 'Ngày báo cáo dd/MM/yyyy' },
            { value: 'previous', label: 'Ngày trước đó' },
            { value: 'long', label: 'ngày dd tháng MM năm yyyy' },
          ]}
          onChange={(format) => onChange({ ...value, format })}
        />
      )}
      {value.kind === 'text' && (
        <WordTextarea
          label="Chữ cố định"
          value={value.text}
          onChange={(text) => onChange({ ...value, text })}
        />
      )}
      {'source' in value && (
        <>
          <WordSelect
            label="Nguồn"
            value={value.source}
            options={sources.map(({ id, label }) => ({ value: id, label }))}
            onChange={(source) => {
              if (source === value.source) return;
              if (value.kind === 'sum') {
                onChange({
                  ...value,
                  source,
                  filters: [],
                  fieldId:
                    numericFields(sources.find(({ id }) => id === source))[0]
                      ?.id ?? '',
                });
              } else if (value.kind === 'list') {
                onChange({ ...value, source, filters: [], fallbackItem: null });
              } else {
                onChange({ ...value, source, filters: [] });
              }
            }}
          />
          {value.kind === 'sum' && (
            <WordSelect
              label="Cột"
              value={value.fieldId}
              options={numericFields(source).map(({ id, label }) => ({
                value: id,
                label,
              }))}
              onChange={(fieldId) => onChange({ ...value, fieldId })}
              search
            />
          )}
          <FilterEditor
            fields={fields}
            value={value.filters}
            onChange={(filters) => onChange({ ...value, filters })}
          />
          {value.kind === 'list' ? (
            <ListFields fields={fields} value={value} onChange={onChange} />
          ) : (
            <WordSelect
              label="Định dạng số"
              value={value.format}
              options={formats}
              onChange={(format) => onChange({ ...value, format })}
            />
          )}
        </>
      )}
    </div>
  );
}
