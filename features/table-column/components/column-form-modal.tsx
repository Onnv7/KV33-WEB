'use client';

import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useDirtyClose } from '@/shared/hooks/use-dirty-close';
import DropList from '@/shared/ui/drop-list';
import { useTableLayout } from '../hooks/use-table-layout';
import { facilitySources } from '../source-values';
import { FieldTitleForm } from '@/shared/ui/field-title-form';
import { Modal } from '@/shared/ui/modal';
import { RowAction } from '@/shared/ui/row-action';
import TextInput from '@/shared/ui/text-input';
import {
  columnTypeGroups,
  columnTypeInfo,
  isChoice,
  maxLengthLimit,
  supportsMinMax,
  supportsUnique,
} from '../column-types';
import { colorLabel, resolveColumnColors } from '../column-colors';
import { ColumnColorPicker } from './column-color-picker';
import { fieldDrafts, parseFieldDrafts } from '../builtin-fields';
import { BuiltinFieldSettings } from './builtin-field-settings';
import {
  formatVietnameseNumber,
  groupVietnameseNumber,
  parseVietnameseNumber,
} from '../custom-values';
import type {
  ColumnChange,
  ColumnColor,
  ColumnDraft,
  ColumnGroup,
  ColumnType,
  ManagedTable,
  ColumnRules,
  ManagedTableColumn,
} from '../types/table-column.types';
import { roleRules } from '../role-rules';

const maxOptions = 100;
const maxLabelLength = 100;

const primaryButton =
  'whitespace-nowrap rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white disabled:opacity-50';
const secondaryButton =
  'whitespace-nowrap rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50';

type EditableOption = {
  key: string;
  id?: string;
  label: string;
  hidden: boolean;
};

type ColumnFormModalProps = {
  table: ManagedTable;
  open: boolean;
  column: ManagedTableColumn | null;
  groups: ColumnGroup[] | null;
  columns: ManagedTableColumn[];
  busy: boolean;
  onClose: () => void;
  onSubmit: (payload: ColumnDraft | ColumnChange) => Promise<void>;
};

export function ColumnFormModal({
  table,
  open,
  column,
  groups,
  columns,
  busy,
  onClose,
  onSubmit,
}: ColumnFormModalProps) {
  if (!open) return null;

  return (
    <ColumnForm
      key={column?.id ?? 'new'}
      table={table}
      column={column}
      groups={groups}
      columns={columns}
      busy={busy}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}

function ColumnForm({
  table,
  column,
  groups,
  columns,
  busy,
  onClose,
  onSubmit,
}: {
  table: ManagedTable;
  column: ManagedTableColumn | null;
  groups: ColumnGroup[] | null;
  columns: ManagedTableColumn[];
  busy: boolean;
  onClose: () => void;
  onSubmit: (payload: ColumnDraft | ColumnChange) => Promise<void>;
}) {
  const builtin = Boolean(column?.builtin);
  const hasUsage = (column?.usageCount ?? 0) > 0;
  const usedOptionIds = new Set(column?.usedOptionIds ?? []);

  const [label, setLabel] = useState(column?.label ?? '');
  const [sourceKey, setSourceKey] = useState(column?.sourceKey ?? '');
  const facilityLayout = useTableLayout('facility');
  const sources = facilitySources(facilityLayout.data ?? []).filter(
    ({ key }) => column || table !== 'schedule' || key !== 'name',
  );
  const source = sources.find(({ key }) => key === sourceKey);
  const canUseSource =
    !column && ['report', 'penalty', 'outreach', 'schedule'].includes(table);
  const [groupId, setGroupId] = useState(column?.groupId ?? '');
  const [color, setColor] = useState<ColumnColor | null>(() => {
    if (column) return column.color;
    return columns.some((other) => other.color === 'auto') ? 'auto' : null;
  });
  const [type, setType] = useState<ColumnType | null>(column?.type ?? null);
  const [required, setRequired] = useState(column?.required ?? false);
  const [unique, setUnique] = useState(column?.rules?.unique ?? false);
  const [min, setMin] = useState(
    column?.rules?.min === undefined
      ? ''
      : groupVietnameseNumber(formatVietnameseNumber(column.rules.min), true),
  );
  const [max, setMax] = useState(
    column?.rules?.max === undefined
      ? ''
      : groupVietnameseNumber(formatVietnameseNumber(column.rules.max), true),
  );
  const [maxLength, setMaxLength] = useState(
    column?.rules?.maxLength === undefined
      ? ''
      : String(column.rules.maxLength),
  );
  const [options, setOptions] = useState<EditableOption[]>(() => {
    if (column && column.options.length > 0) {
      return column.options.map((option) => ({
        key: option.id,
        id: option.id,
        label: option.label,
        hidden: option.hidden,
      }));
    }
    return [{ key: 'option-0', label: '', hidden: false }];
  });
  const [nextOptionKey, setNextOptionKey] = useState(1);
  const [error, setError] = useState('');
  const [builtinDrafts, setBuiltinDrafts] = useState(() =>
    fieldDrafts(column?.fields ?? []),
  );
  const snapshot = JSON.stringify({
    label,
    sourceKey,
    color,
    groupId,
    type,
    required,
    unique,
    min,
    max,
    maxLength,
    options: options.map(({ id, label: optionLabel, hidden }) => ({
      id,
      label: optionLabel,
      hidden,
    })),
    builtinDrafts,
  });
  const [initialSnapshot] = useState(snapshot);
  const guard = useDirtyClose(snapshot !== initialSnapshot, onClose);
  const handleClose = () => {
    if (!busy) guard.close();
  };

  const draftId = column?.id ?? '';
  const draftColumn = { id: draftId, groupId: groupId || null, color };
  const shade = resolveColumnColors(
    column
      ? columns.map((other) => (other.id === draftId ? draftColumn : other))
      : [...columns, draftColumn],
  ).get(draftId);

  function changeSource(key: string) {
    const next = sources.find((item) => item.key === key);
    if (!label.trim() || label === source?.label) setLabel(next?.label ?? '');
    setSourceKey(key);
    setError('');
  }

  function addOption() {
    if (options.length >= maxOptions) return;
    setOptions((current) => [
      ...current,
      { key: `option-${nextOptionKey}`, label: '', hidden: false },
    ]);
    setNextOptionKey((current) => current + 1);
    setError('');
  }

  function updateOptionLabel(key: string, value: string) {
    setOptions((current) =>
      current.map((option) =>
        option.key === key ? { ...option, label: value } : option,
      ),
    );
    setError('');
  }

  function toggleOptionHidden(key: string) {
    setOptions((current) =>
      current.map((option) =>
        option.key === key ? { ...option, hidden: !option.hidden } : option,
      ),
    );
    setError('');
  }

  function removeOption(key: string) {
    setOptions((current) => current.filter((option) => option.key !== key));
    setError('');
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const trimmedLabel = label.trim();
    if (!trimmedLabel) {
      setError('Vui lòng nhập tên cột.');
      return;
    }
    if (trimmedLabel.length > maxLabelLength) {
      setError(`Tên cột tối đa ${maxLabelLength} ký tự.`);
      return;
    }

    if (column?.builtin) {
      const parsed = parseFieldDrafts(column.fields, builtinDrafts);
      if (parsed.error) {
        setError(parsed.error);
        return;
      }
      void onSubmit({
        label: trimmedLabel,
        color,
        ...(groups ? { groupId: groupId || null } : {}),
        ...(parsed.changes.length ? { fields: parsed.changes } : {}),
      });
      return;
    }
    if (sourceKey) {
      const shared = {
        label: trimmedLabel,
        color,
        ...(groups ? { groupId: groupId || null } : {}),
      };
      void onSubmit(
        column
          ? shared
          : {
              ...shared,
              sourceKey,
              type: source?.type ?? 'TEXT',
              required: false,
              options: [],
              rules: {},
            },
      );
      return;
    }

    if (!type) {
      setError('Vui lòng chọn kiểu dữ liệu.');
      return;
    }

    const rules: ColumnRules = {};
    if (supportsUnique(type) && unique) rules.unique = true;
    if (supportsMinMax(type)) {
      const minimum =
        min.trim() === '' ? undefined : parseVietnameseNumber(min.trim());
      const maximum =
        max.trim() === '' ? undefined : parseVietnameseNumber(max.trim());
      if (
        minimum === null ||
        maximum === null ||
        ((type === 'INTEGER' || type === 'MONEY') &&
          ((minimum !== undefined && !Number.isInteger(minimum)) ||
            (maximum !== undefined && !Number.isInteger(maximum))))
      ) {
        setError('Giá trị nhỏ nhất hoặc lớn nhất không hợp lệ.');
        return;
      }
      if (minimum !== undefined && maximum !== undefined && minimum > maximum) {
        setError('Nhỏ nhất không được lớn hơn lớn nhất.');
        return;
      }
      if (minimum !== undefined) rules.min = minimum;
      if (maximum !== undefined) rules.max = maximum;
    }
    const limit = maxLengthLimit(type);
    if (limit !== undefined && maxLength.trim() !== '') {
      const length = Number(maxLength);
      if (
        !/^\d+$/.test(maxLength.trim()) ||
        !Number.isInteger(length) ||
        length < 1 ||
        length > limit
      ) {
        setError(`Độ dài tối đa phải từ 1 đến ${limit}.`);
        return;
      }
      rules.maxLength = length;
    }

    const preparedOptions = isChoice(type)
      ? options.map((option) => ({
          ...(option.id ? { id: option.id } : {}),
          label: option.label.trim(),
          hidden: option.hidden,
        }))
      : [];

    if (isChoice(type)) {
      if (preparedOptions.length > maxOptions) {
        setError(`Tối đa ${maxOptions} lựa chọn.`);
        return;
      }
      if (preparedOptions.some((option) => !option.label)) {
        setError('Tên lựa chọn không được để trống.');
        return;
      }
      const seen = new Set<string>();
      for (const option of preparedOptions) {
        const normalized = option.label.toLocaleLowerCase('vi');
        if (seen.has(normalized)) {
          setError('Các lựa chọn không được trùng tên.');
          return;
        }
        seen.add(normalized);
      }
      if (!preparedOptions.some((option) => !option.hidden)) {
        setError('Cần ít nhất một lựa chọn đang hiện.');
        return;
      }
    }

    void onSubmit({
      label: trimmedLabel,
      color,
      ...(groups ? { groupId: groupId || null } : {}),
      type,
      required: required && type !== 'BOOLEAN',
      options: preparedOptions,
      rules,
    });
  }

  return (
    <>
      <Modal
        open
        fitContent
        title={column ? 'Sửa cột dữ liệu' : 'Thêm cột dữ liệu'}
        maxWidth="max-w-2xl"
        onClose={handleClose}
      >
        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          {column?.role && type !== column.type && (
            <p role="status" className="text-sm text-amber-700">
              Quy tắc sẽ ngừng áp dụng: {roleRules[column.role]}.
            </p>
          )}
          {canUseSource && (
            <FieldTitleForm label="Lấy từ bảng Cơ sở" htmlFor="column-source">
              <DropList
                id="column-source"
                disabled={busy || facilityLayout.loading}
                value={sourceKey}
                placeholder="Không (tự nhập)"
                options={[
                  { value: '', label: 'Không (tự nhập)' },
                  ...sources.map((item) => ({
                    value: item.key,
                    label: item.label,
                  })),
                ]}
                onChange={changeSource}
              />
            </FieldTitleForm>
          )}

          {column?.sourceKey && (
            <p className="text-muted-foreground text-sm">
              Dữ liệu lấy từ cột {source?.label ?? column.label} của bảng Cơ sở.
            </p>
          )}

          <TextInput
            id="column-label"
            variant="compact"
            label="Tên cột"
            required
            autoFocus
            maxLength={maxLabelLength}
            disabled={busy}
            value={label}
            onChange={(event) => {
              setLabel(event.target.value);
              setError('');
            }}
          />

          <div className="text-foreground flex items-center gap-2 text-sm font-medium">
            <span>Màu</span>
            <ColumnColorPicker
              label="Màu cột"
              value={color}
              shade={shade}
              disabled={busy}
              onChange={setColor}
            />
            <span className="text-muted-foreground font-normal">
              {colorLabel(color)}
            </span>
          </div>

          {column?.builtin && (
            <BuiltinFieldSettings
              column={column}
              drafts={builtinDrafts}
              disabled={busy}
              onChange={(key, draft) => {
                setBuiltinDrafts((current) => ({ ...current, [key]: draft }));
                setError('');
              }}
            />
          )}

          {groups && (
            <FieldTitleForm label="Nhóm" htmlFor="column-group">
              <DropList
                id="column-group"
                disabled={busy}
                value={groupId}
                placeholder="Không có nhóm"
                options={[
                  { value: '', label: 'Không có nhóm' },
                  ...groups.map(({ id, name }) => ({
                    value: id,
                    label: name,
                  })),
                ]}
                onChange={setGroupId}
              />
            </FieldTitleForm>
          )}

          {!builtin && !sourceKey && (
            <>
              <fieldset className="space-y-1.5">
                <legend className="text-foreground mb-1.5 text-sm font-medium">
                  Kiểu dữ liệu <span className="text-red-500">*</span>
                </legend>
                {columnTypeGroups.map((group) => (
                  <div key={group.label} className="space-y-1">
                    <p className="text-muted-foreground text-xs font-medium">
                      {group.label}
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {group.types.map((option) => {
                        const {
                          label: name,
                          hint,
                          icon: Icon,
                        } = columnTypeInfo[option];
                        return (
                          <label
                            key={option}
                            className="border-border has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:outline-primary flex cursor-pointer items-center gap-2.5 rounded-lg border px-2.5 py-1.5 has-focus-visible:outline-2 has-disabled:cursor-not-allowed has-disabled:opacity-60"
                          >
                            <input
                              type="radio"
                              name="column-type"
                              className="sr-only"
                              disabled={busy || hasUsage}
                              checked={type === option}
                              onChange={() => {
                                setType(option);
                                if (!supportsUnique(option)) setUnique(false);
                                if (!supportsMinMax(option)) {
                                  setMin('');
                                  setMax('');
                                }
                                if (maxLengthLimit(option) === undefined)
                                  setMaxLength('');
                                setError('');
                              }}
                            />
                            <Icon size={18} className="shrink-0" aria-hidden />
                            <span className="min-w-0">
                              <span className="block text-sm font-medium">
                                {name}
                              </span>
                              <span className="text-muted-foreground block text-xs">
                                {hint}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
                {hasUsage && (
                  <p className="text-muted-foreground text-xs">
                    Đã có dữ liệu nên không đổi được kiểu
                  </p>
                )}
              </fieldset>

              {type !== 'BOOLEAN' && (
                <fieldset className="space-y-2">
                  <legend className="text-foreground mb-1.5 text-sm font-medium">
                    Ràng buộc
                  </legend>

                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={required}
                      disabled={busy}
                      onChange={(event) => setRequired(event.target.checked)}
                      className="border-border text-primary focus-visible:outline-primary h-4 w-4 rounded"
                    />
                    <span>Bắt buộc nhập</span>
                  </label>

                  {required &&
                    column &&
                    !column.required &&
                    column.emptyCount > 0 && (
                      <p className="text-muted-foreground text-xs">
                        Đang có {column.emptyCount} dòng trống. Các dòng này
                        phải điền khi sửa.
                      </p>
                    )}
                  {supportsUnique(type) && (
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={unique}
                        disabled={busy}
                        onChange={(event) => setUnique(event.target.checked)}
                        className="border-border text-primary focus-visible:outline-primary h-4 w-4 rounded"
                      />
                      <span>Không được trùng (duy nhất)</span>
                    </label>
                  )}
                  {supportsMinMax(type) && (
                    <div className="grid grid-cols-2 gap-2">
                      <TextInput
                        id="column-min"
                        variant="compact"
                        label="Nhỏ nhất"
                        inputMode="decimal"
                        disabled={busy}
                        value={min}
                        onChange={(event) => {
                          setMin(
                            groupVietnameseNumber(event.target.value, true),
                          );
                          setError('');
                        }}
                      />
                      <TextInput
                        id="column-max"
                        variant="compact"
                        label="Lớn nhất"
                        inputMode="decimal"
                        disabled={busy}
                        value={max}
                        onChange={(event) => {
                          setMax(
                            groupVietnameseNumber(event.target.value, true),
                          );
                          setError('');
                        }}
                      />
                    </div>
                  )}
                  {maxLengthLimit(type) !== undefined && (
                    <TextInput
                      id="column-max-length"
                      variant="compact"
                      label="Độ dài tối đa"
                      inputMode="numeric"
                      disabled={busy}
                      value={maxLength}
                      onChange={(event) => {
                        setMaxLength(event.target.value);
                        setError('');
                      }}
                    />
                  )}
                </fieldset>
              )}

              {isChoice(type) && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-foreground text-sm font-medium">
                      Lựa chọn
                    </span>
                    <button
                      type="button"
                      disabled={busy || options.length >= maxOptions}
                      onClick={addOption}
                      className="text-primary hover:bg-primary/10 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium disabled:opacity-50"
                    >
                      <Plus size={14} aria-hidden />
                      Thêm lựa chọn
                    </button>
                  </div>
                  <div className="space-y-2">
                    {options.map((option, index) => {
                      const inUse = Boolean(
                        option.id && usedOptionIds.has(option.id),
                      );
                      return (
                        <div
                          key={option.key}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="text"
                            aria-label={`Lựa chọn ${index + 1}`}
                            disabled={busy}
                            value={option.label}
                            placeholder={`Lựa chọn ${index + 1}`}
                            onChange={(event) =>
                              updateOptionLabel(option.key, event.target.value)
                            }
                            className="border-border bg-card text-foreground focus-visible:outline-primary h-9 min-w-0 flex-1 rounded-lg border px-3 text-sm focus-visible:outline-2 disabled:opacity-60"
                          />
                          <RowAction
                            icon={option.hidden ? Eye : EyeOff}
                            label={
                              option.hidden
                                ? `Hiện lựa chọn ${index + 1}`
                                : `Ẩn lựa chọn ${index + 1}`
                            }
                            hint={option.hidden ? 'Hiện' : 'Ẩn'}
                            tone="warning"
                            disabled={busy}
                            onClick={() => toggleOptionHidden(option.key)}
                          />
                          <RowAction
                            icon={Trash2}
                            label={`Xóa lựa chọn ${index + 1}`}
                            hint={
                              inUse
                                ? 'Lựa chọn đang có dữ liệu, chỉ ẩn được'
                                : 'Xóa'
                            }
                            tone="danger"
                            disabled={busy || inUse}
                            onClick={() => removeOption(option.key)}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              className={secondaryButton}
              disabled={busy}
              onClick={handleClose}
            >
              Hủy
            </button>
            <button type="submit" className={primaryButton} disabled={busy}>
              {busy ? 'Đang lưu…' : 'Lưu'}
            </button>
          </div>
        </form>
      </Modal>
      {guard.confirmation}
    </>
  );
}
