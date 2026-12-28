import { Trash2 } from 'lucide-react';
import { secondaryButton } from '@/features/daily-report/components/report-controls';
import { RowAction } from '@/shared/ui/row-action';
import type { Source, TableCell, TableSource } from '../types/daily-word.types';
import { FilterEditor } from './filter-editor';
import {
  OrderedFields,
  WordInput,
  WordSelect,
  WordTextarea,
} from './word-fields';

export function TableEditor({
  name,
  sources,
  value,
  onChange,
}: {
  name: string;
  sources: Source[];
  value: TableSource;
  onChange: (value: TableSource) => void;
}) {
  const fields = sources.find(({ id }) => id === value.source)?.fields ?? [];

  function changeCell(index: number, next: TableCell) {
    onChange({
      ...value,
      cells: value.cells.map((cell, position) =>
        position === index ? next : cell,
      ),
    });
  }

  return (
    <fieldset className="border-border min-w-0 space-y-3 rounded-lg border p-3">
      <legend className="text-foreground px-1 text-sm font-semibold">{`[BANG:${name}]`}</legend>
      <WordSelect
        label="Nguồn"
        value={value.source}
        options={sources.map(({ id, label }) => ({ value: id, label }))}
        onChange={(source) => {
          if (source === value.source) return;
          onChange({
            ...value,
            source,
            filters: [],
            sortBy: [],
            cells: value.cells.map((cell) =>
              cell.kind === 'mark' ? { ...cell, filters: [] } : cell,
            ),
          });
        }}
      />
      <FilterEditor
        fields={fields}
        value={value.filters}
        onChange={(filters) => onChange({ ...value, filters })}
      />
      <OrderedFields
        fields={fields}
        value={value.sortBy}
        onChange={(sortBy) => onChange({ ...value, sortBy })}
      />
      <div className="space-y-2">
        {value.cells.map((cell, index) => (
          <fieldset
            key={index}
            className="border-border min-w-0 space-y-2 rounded-lg border p-2"
          >
            <legend className="px-1 text-sm font-medium">
              Cột {index + 1}
            </legend>
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <WordSelect
                  label="Loại"
                  value={cell.kind}
                  options={[
                    { value: 'template', label: 'Mẫu' },
                    { value: 'mark', label: 'Đánh dấu' },
                  ]}
                  onChange={(kind) => {
                    if (kind === cell.kind) return;
                    changeCell(
                      index,
                      kind === 'template'
                        ? { kind, text: '' }
                        : { kind, filters: [], mark: 'X' },
                    );
                  }}
                />
              </div>
              <RowAction
                icon={Trash2}
                tone="danger"
                label={`Xóa cột ${index + 1}`}
                onClick={() =>
                  onChange({
                    ...value,
                    cells: value.cells.filter(
                      (_, position) => position !== index,
                    ),
                  })
                }
              />
            </div>
            {cell.kind === 'template' ? (
              <WordTextarea
                label="Mẫu"
                value={cell.text}
                fields={fields}
                rowNumber
                onChange={(text) => changeCell(index, { ...cell, text })}
              />
            ) : (
              <>
                <FilterEditor
                  fields={fields}
                  value={cell.filters}
                  onChange={(filters) =>
                    changeCell(index, { ...cell, filters })
                  }
                />
                <WordInput
                  label="Dấu"
                  value={cell.mark}
                  onChange={(mark) => changeCell(index, { ...cell, mark })}
                />
              </>
            )}
          </fieldset>
        ))}
        <button
          type="button"
          className={secondaryButton}
          onClick={() =>
            onChange({
              ...value,
              cells: [...value.cells, { kind: 'template', text: '' }],
            })
          }
        >
          Thêm cột
        </button>
      </div>
      <WordSelect
        label="Khi không có dòng"
        value={value.whenEmpty}
        options={[
          { value: 'remove', label: 'Xóa bảng' },
          { value: 'keep', label: 'Giữ bảng' },
        ]}
        onChange={(whenEmpty) => onChange({ ...value, whenEmpty })}
      />
    </fieldset>
  );
}
