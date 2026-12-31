import { EditableText } from '@/features/daily-word/components/editable-text';
import type { TextEdit } from '@/features/daily-word/types/daily-word.types';
import type { TextDrafts } from '@/features/daily-word/word-text-drafts';
import type { TemplateBlock } from '../types';

type TextEditing = {
  textDrafts: TextDrafts | null;
  onTextChange: (edit: TextEdit) => void;
};

function TemplateText({ text }: { text: string }) {
  return text.split(/(\{\{[^{}]*\}\})/).map((part, index) =>
    index % 2 ? (
      <span key={index} className="bg-primary/10 text-primary rounded px-0.5">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function TemplateTable({
  table,
  textDrafts,
  onTextChange,
}: TextEditing & { table: Extract<TemplateBlock, { kind: 'table' }> }) {
  return (
    <div className="border-border overflow-clip rounded-lg border">
      <table className="w-full border-collapse text-xs">
        <tbody>
          {table.rows.map((row) => (
            <tr
              key={row.row}
              className="border-border border-t first:border-t-0"
            >
              {row.texts.map((text, cell) => (
                <td
                  key={cell}
                  className="border-border border-r px-3 py-2 align-top wrap-anywhere whitespace-pre-wrap last:border-r-0"
                >
                  {textDrafts ? (
                    <EditableText
                      path={{
                        kind: 'cell',
                        body: table.body,
                        row: row.row,
                        cell,
                      }}
                      raw={text}
                      locked={row.locked[cell] ?? null}
                      drafts={textDrafts}
                      onChange={onTextChange}
                    />
                  ) : (
                    <TemplateText text={text} />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TemplateOutline({
  blocks,
  ...editing
}: TextEditing & { blocks: TemplateBlock[] }) {
  const { textDrafts, onTextChange } = editing;

  return (
    <div className="border-border bg-background max-h-[55dvh] min-h-48 space-y-2 overflow-auto rounded-lg border p-3 text-sm wrap-anywhere lg:max-h-[calc(100dvh-19rem)]">
      {blocks.length === 0 && (
        <p className="text-muted-foreground">Mẫu không có nội dung.</p>
      )}
      {blocks.map((block, index) =>
        block.kind === 'table' ? (
          <TemplateTable key={index} table={block} {...editing} />
        ) : textDrafts ? (
          <div key={index}>
            <EditableText
              path={block.path}
              raw={block.text}
              locked={block.locked}
              drafts={textDrafts}
              onChange={onTextChange}
            />
          </div>
        ) : (
          <p key={index} className="whitespace-pre-wrap">
            <TemplateText text={block.text} />
          </p>
        ),
      )}
    </div>
  );
}
