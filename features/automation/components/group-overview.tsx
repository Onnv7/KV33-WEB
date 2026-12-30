'use client';

import type { Draft } from '../automation-graph';
import type { AutomationRun, NodeType } from '../automation.types';
import { groupItems, ItemChip, useDropZone, type ItemRef } from './group-items';
import { GroupTile } from './group-tile';

export function GroupOverview({
  draft,
  runs,
  expected,
  onRename,
  onOpen,
  onDelete,
  onMove,
  onDetails,
}: {
  draft: Draft;
  runs: AutomationRun[];
  expected: Partial<Record<NodeType, string>>;
  onRename: (chainId: string, name: string) => void;
  onOpen: (chainId: string, itemId?: string) => void;
  onDelete: (chainId: string) => void;
  onMove: (item: ItemRef, chainId: string | null) => void;
  onDetails: (itemId: string) => void;
}) {
  const { over, handlers } = useDropZone((item) => onMove(item, null));
  const ungrouped = groupItems(draft, null);
  return (
    <>
      {draft.chains.length === 0 ? (
        <p className="border-border text-muted-foreground rounded-xl border border-dashed p-6 text-center text-sm">
          Chưa có nhóm nào. Bấm “Tạo nhóm” rồi kéo việc vào nhóm.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {draft.chains.map((chain) => (
            <GroupTile
              key={chain.id}
              chain={chain}
              items={groupItems(draft, chain.id)}
              cards={draft.cards.filter((card) => card.chainId === chain.id)}
              runs={runs}
              expected={expected}
              onRename={(name) => onRename(chain.id, name)}
              onOpen={(itemId) => onOpen(chain.id, itemId)}
              onDelete={() => onDelete(chain.id)}
              onMove={(item) => onMove(item, chain.id)}
            />
          ))}
        </div>
      )}
      <section
        {...handlers}
        aria-label="Chưa thuộc nhóm"
        className={`bg-card space-y-3 rounded-xl border p-4 transition ${
          over
            ? 'border-primary ring-primary bg-primary/5 ring-2'
            : 'border-border'
        }`}
      >
        <h2 className="text-base font-semibold">Chưa thuộc nhóm</h2>
        <div className="flex flex-wrap gap-2">
          {ungrouped.length === 0 && (
            <p className="text-muted-foreground text-sm">
              Mọi việc đã vào nhóm. Kéo việc ra đây để bỏ khỏi nhóm.
            </p>
          )}
          {ungrouped.map((item) => (
            <ItemChip
              key={item.id}
              item={item}
              onClick={() => onDetails(item.id)}
            />
          ))}
        </div>
      </section>
    </>
  );
}
