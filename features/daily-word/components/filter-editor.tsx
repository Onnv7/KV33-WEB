import { useId } from 'react';
import { Trash2 } from 'lucide-react';
import { secondaryButton } from '@/features/daily-report/components/report-controls';
import {
  FieldGroupTitleForm,
  FieldTitleForm,
} from '@/shared/ui/field-title-form';
import { MultiSelect } from '@/shared/ui/multi-select';
import { RowAction } from '@/shared/ui/row-action';
import type { Filter, SourceField } from '../types/daily-word.types';
import { WordInput, WordSelect } from './word-fields';

function initialFilter(field: SourceField): Filter {
  if (field.type === 'select' || field.type === 'multi')
    return { fieldId: field.id, op: 'includes', optionIds: [] };
  if (field.type === 'boolean') return { fieldId: field.id, op: 'isTrue' };
  return { fieldId: field.id, op: 'nonEmpty' };
}

function FilterCondition({
  field,
  value,
  onChange,
}: {
  field: SourceField | undefined;
  value: Filter;
  onChange: (filter: Filter) => void;
}) {
  const id = useId();
  const { fieldId } = value;
  if (field?.type === 'select' || field?.type === 'multi') {
    return (
      <FieldTitleForm label="Giá trị" htmlFor={id}>
        <MultiSelect
          id={id}
          placeholder="Chọn giá trị…"
          value={value.op === 'includes' ? value.optionIds : []}
          options={(field.options ?? []).map(({ id, label }) => ({
            value: id,
            label,
          }))}
          onChange={(optionIds) =>
            onChange({ fieldId, op: 'includes', optionIds })
          }
        />
      </FieldTitleForm>
    );
  }
  if (field?.type === 'boolean') {
    return (
      <WordSelect
        label="Điều kiện"
        value={value.op === 'isFalse' ? 'isFalse' : 'isTrue'}
        options={[
          { value: 'isTrue', label: 'Có' },
          { value: 'isFalse', label: 'Không' },
        ]}
        onChange={(op) => onChange({ fieldId, op })}
      />
    );
  }
  return (
    <div className="space-y-2">
      <WordSelect
        label="Điều kiện"
        value={value.op === 'contains' ? 'contains' : 'nonEmpty'}
        options={[
          { value: 'contains', label: 'Chứa' },
          { value: 'nonEmpty', label: 'Không rỗng' },
        ]}
        onChange={(op) =>
          onChange(
            op === 'contains' ? { fieldId, op, text: '' } : { fieldId, op },
          )
        }
      />
      {value.op === 'contains' && (
        <WordInput
          label="Nội dung"
          value={value.text}
          onChange={(text) => onChange({ ...value, text })}
        />
      )}
    </div>
  );
}

export function FilterEditor({
  fields,
  value,
  onChange,
}: {
  fields: SourceField[];
  value: Filter[];
  onChange: (filters: Filter[]) => void;
}) {
  const options = fields.map(({ id, label }) => ({ value: id, label }));
  const first = fields[0];
  return (
    <FieldGroupTitleForm label="Bộ lọc">
      <div className="space-y-2">
        {value.map((filter, index) => (
          <div
            key={index}
            className="border-border grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 rounded-lg border p-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
          >
            <WordSelect
              label="Cột"
              value={filter.fieldId}
              options={options}
              search
              onChange={(id) => {
                const field = fields.find((field) => field.id === id);
                if (field)
                  onChange(
                    value.map((item, position) =>
                      position === index ? initialFilter(field) : item,
                    ),
                  );
              }}
            />
            <div className="col-start-1 row-start-2 sm:col-start-2 sm:row-start-1">
              <FilterCondition
                field={fields.find((field) => field.id === filter.fieldId)}
                value={filter}
                onChange={(next) =>
                  onChange(
                    value.map((item, position) =>
                      position === index ? next : item,
                    ),
                  )
                }
              />
            </div>
            <div className="pt-5">
              <RowAction
                icon={Trash2}
                tone="danger"
                label={`Xóa bộ lọc ${index + 1}`}
                onClick={() =>
                  onChange(value.filter((_, position) => position !== index))
                }
              />
            </div>
          </div>
        ))}
        <button
          type="button"
          className={secondaryButton}
          disabled={!first}
          onClick={() => {
            if (first) onChange([...value, initialFilter(first)]);
          }}
        >
          Thêm bộ lọc
        </button>
      </div>
    </FieldGroupTitleForm>
  );
}
