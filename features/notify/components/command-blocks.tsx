import { useId, useState, type DragEvent } from 'react';
import { Trash2 } from 'lucide-react';
import {
  LoadError,
  filterPanel,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { PlaceholderEditor } from '@/features/daily-word/components/placeholder-editor';
import type {
  PlaceholderSource,
  Source,
} from '@/features/daily-word/types/daily-word.types';
import { summarizePlaceholder } from '@/features/daily-word/word-designer-data';
import { RowAction } from '@/shared/ui/row-action';
import TextInput from '@/shared/ui/text-input';
import { commandTags } from '../notify.constants';
import { referencedKeys, validateBlockKey } from '../notify-domain';
import type { CommandBlocks } from '../types/notify.types';

export const blockPalette: {
  kind: PlaceholderSource['kind'];
  label: string;
  prefix: string;
}[] = [
  { kind: 'count', label: 'Đếm', prefix: 'dem' },
  { kind: 'sum', label: 'Tổng', prefix: 'tong' },
  { kind: 'list', label: 'Danh sách', prefix: 'ds' },
  { kind: 'date', label: 'Ngày', prefix: 'ngay' },
  { kind: 'text', label: 'Chữ', prefix: 'chu' },
];

export type PaletteItem = (typeof blockPalette)[number];

function summarizeBlock(block: PlaceholderSource, sources: Source[]) {
  return block.kind === 'date' ? 'Ngày' : summarizePlaceholder(block, sources);
}

export function BlockPalette({
  disabled,
  onInsert,
  onDragStart,
  onDragEnd,
}: {
  disabled: boolean;
  onInsert: (item: PaletteItem) => void;
  onDragStart: (item: PaletteItem, event: DragEvent) => void;
  onDragEnd: () => void;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">Khối dữ liệu</p>
      <div className="flex flex-wrap gap-1.5">
        {blockPalette.map((item) => (
          <button
            key={item.kind}
            type="button"
            draggable={!disabled}
            disabled={disabled}
            className={secondaryButton + ' cursor-grab'}
            onMouseUp={(event) => event.currentTarget.blur()}
            onClick={() => onInsert(item)}
            onDragStart={(event) => onDragStart(item, event)}
            onDragEnd={onDragEnd}
          >
            + {item.label}
          </button>
        ))}
      </div>
      <p className="text-muted-foreground text-xs">
        Kéo khối thả vào nội dung trả lời, hoặc bấm để chèn tại con trỏ.
      </p>
    </div>
  );
}

export function BlockChips({
  blocks,
  reply,
  sources,
  selected,
  onSelect,
}: {
  blocks: CommandBlocks;
  reply: string;
  sources: Source[];
  selected: string;
  onSelect: (key: string) => void;
}) {
  const used = referencedKeys(reply);
  const entries = Object.entries(blocks);
  if (!entries.length) return null;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Khối đã tạo">
      {entries.map(([key, block]) => (
        <li key={key} className="max-w-full">
          <button
            type="button"
            aria-pressed={selected === key}
            className={`flex max-w-full flex-col rounded-lg border px-2.5 py-1.5 text-left transition ${selected === key ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted'}`}
            onClick={() => onSelect(key)}
          >
            <code className="text-primary text-xs font-semibold">{`{${key}}`}</code>
            <span className="text-muted-foreground max-w-full truncate text-xs">
              {summarizeBlock(block, sources)}
              {!used.includes(key) && ' · chưa chèn, sẽ không được lưu'}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function BlockName({
  name,
  taken,
  disabled,
  onRename,
}: {
  name: string;
  taken: string[];
  disabled: boolean;
  onRename: (next: string) => void;
}) {
  const id = useId();
  const [value, setValue] = useState(name);
  const [error, setError] = useState('');

  function rename() {
    const next = value.trim();
    if (next === name) return;
    const message = validateBlockKey(
      next,
      taken,
      commandTags.map(({ tag }) => tag),
    );
    setError(message);
    if (!message) onRename(next);
  }

  return (
    <div className="space-y-1">
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <TextInput
            id={id}
            label="Tên khối"
            maxLength={30}
            value={value}
            disabled={disabled}
            onChange={(event) => {
              setError('');
              setValue(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') rename();
            }}
          />
        </div>
        <button
          type="button"
          className={secondaryButton}
          disabled={disabled || value.trim() === name}
          onClick={rename}
        >
          Đổi tên
        </button>
      </div>
      {error && (
        <p role="alert" className="text-destructive text-xs">
          {error}
        </p>
      )}
    </div>
  );
}

export function BlockPanel({
  blocks,
  reply,
  sources,
  loading,
  error,
  retry,
  selected,
  disabled,
  onChange,
  onRename,
  onRemove,
}: {
  blocks: CommandBlocks;
  reply: string;
  sources: Source[];
  loading: boolean;
  error: boolean;
  retry: () => void;
  selected: string;
  disabled: boolean;
  onChange: (key: string, block: PlaceholderSource) => void;
  onRename: (from: string, to: string) => void;
  onRemove: (key: string) => void;
}) {
  const block = Object.hasOwn(blocks, selected) ? blocks[selected] : undefined;
  return (
    <aside aria-label="Thiết lập khối" className={`min-w-0 ${filterPanel}`}>
      {error ? (
        <LoadError retry={retry}>Không tải được nguồn dữ liệu.</LoadError>
      ) : loading ? (
        <p role="status" className="text-sm">
          Đang tải nguồn dữ liệu…
        </p>
      ) : block ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-foreground min-w-0 text-sm font-semibold wrap-anywhere">{`{${selected}}`}</h3>
            <RowAction
              icon={Trash2}
              tone="danger"
              label={`Xóa khối ${selected}`}
              onClick={() => onRemove(selected)}
            />
          </div>
          <BlockName
            key={`name-${selected}`}
            name={selected}
            taken={[...Object.keys(blocks), ...referencedKeys(reply)].filter(
              (key) => key !== selected,
            )}
            disabled={disabled}
            onRename={(next) => onRename(selected, next)}
          />
          <fieldset disabled={disabled} className="min-w-0">
            <PlaceholderEditor
              key={selected}
              sources={sources}
              value={block}
              onChange={(next) => onChange(selected, next)}
            />
          </fieldset>
        </>
      ) : (
        <p className="text-muted-foreground text-sm">
          Chèn một khối dữ liệu hoặc chọn khối đã tạo để thiết lập.
        </p>
      )}
    </aside>
  );
}
