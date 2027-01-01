'use client';

import { useRef, useState, type ReactNode } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  type Connection,
  type EdgeChangeset,
  type NodeChangeset,
  type ReactFlowInstance,
} from '@xyflow/react';
import '@xyflow/react/style.css';
import { ArrowLeft } from 'lucide-react';
import { secondaryButton } from '@/features/daily-report/components/report-controls';
import {
  everyDay,
  isCycle,
  renameGroup,
  toEdges,
  toFlowNode,
  type CardFlowNode,
  type Draft,
} from '../automation-graph';
import type { AutomationChain, AutomationNode } from '../automation.types';
import { AutomationCard, CardContext } from './automation-card';
import { BoardDrawer } from './board-drawer';
import {
  groupItems,
  GroupName,
  hasItem,
  ItemChip,
  readItem,
  type ItemRef,
} from './group-items';
import { InfoCardNode, type InfoFlowNode } from './info-card';

type BoardNode = CardFlowNode | InfoFlowNode;
type Edge = ReturnType<typeof toEdges>[number] & { selected?: boolean };
type Size = { width: number; height: number };
type Point = { x: number; y: number };

const nodeTypes = { card: AutomationCard, info: InfoCardNode };
const fitOptions = {
  padding: { top: '40px', bottom: '40px', left: '230px', right: '340px' },
  maxZoom: 1,
} as const;
const leftKey = 'automation.leftOpen';
const rightKey = 'automation.rightOpen';

function useDrawer(key: string, forced = false) {
  const [open, setOpen] = useState(() => {
    if (forced) return true;
    try {
      return window.localStorage.getItem(key) !== 'false';
    } catch {
      return true;
    }
  });

  function change(next: boolean) {
    setOpen(next);
    try {
      window.localStorage.setItem(key, String(next));
    } catch {
      return;
    }
  }

  return [open, change] as const;
}

export function GroupBoard({
  chain,
  draft,
  context,
  selectedId,
  details,
  busy,
  onSelect,
  onChange,
  onMove,
  onBack,
}: {
  chain: AutomationChain;
  draft: Draft;
  context: React.ContextType<typeof CardContext>;
  selectedId: string | null;
  details: ReactNode;
  busy: boolean;
  onSelect: (itemId: string | null) => void;
  onChange: (update: (draft: Draft) => Draft) => void;
  onMove: (item: ItemRef, chainId: string) => void;
  onBack: () => void;
}) {
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [sizes, setSizes] = useState<Record<string, Size>>({});
  const [leftOpen, setLeftOpen] = useDrawer(leftKey);
  const [rightOpen, setRightOpen] = useDrawer(rightKey, selectedId !== null);
  const instance = useRef<ReactFlowInstance<BoardNode, Edge> | null>(null);

  const cards = draft.cards.filter((card) => card.chainId === chain.id);
  const infoCards = draft.infoCards.filter((card) => card.chainId === chain.id);
  const nodes: BoardNode[] = [
    ...cards.map((card) => ({
      ...toFlowNode(card),
      selected: card.id === selectedId,
      measured: sizes[card.id],
    })),
    ...infoCards.map((card) => ({
      id: card.key,
      type: 'info' as const,
      position: { x: card.x, y: card.y },
      data: { card },
      selected: card.key === selectedId,
      measured: sizes[card.key],
      deletable: false,
      connectable: false,
    })),
  ];
  const edges: Edge[] = toEdges(cards).map((edge) => ({
    ...edge,
    selected: edge.id === selectedEdgeId,
  }));

  function select(id: string | null) {
    onSelect(id);
    setSelectedEdgeId(null);
    if (id !== null) setRightOpen(true);
  }

  function add(item: ItemRef, position?: Point) {
    onMove(item, chain.id);
    if (position) place({ [item.id]: position });
    select(item.id);
  }

  function place(positions: Record<string, Point>) {
    onChange((current) => ({
      ...current,
      cards: current.cards.map((card) =>
        positions[card.id] ? { ...card, ...positions[card.id] } : card,
      ),
      infoCards: current.infoCards.map((card) =>
        positions[card.key] ? { ...card, ...positions[card.key] } : card,
      ),
    }));
  }

  function changeNodes(changes: NodeChangeset<BoardNode>) {
    const positions = changes
      .getByType('position')
      .flatMap((change) =>
        change.position ? [[change.id, change.position] as const] : [],
      );
    const measured = changes
      .getByType('dimensions')
      .flatMap((change) =>
        change.dimensions ? [[change.id, change.dimensions] as const] : [],
      );
    if (positions.length) place(Object.fromEntries(positions));
    if (measured.length)
      setSizes((current) => ({ ...current, ...Object.fromEntries(measured) }));
  }

  function makeFixed(card: AutomationNode) {
    return card.timing.mode === 'after'
      ? { ...card, timing: everyDay() }
      : card;
  }

  function changeEdges(changes: EdgeChangeset<Edge>) {
    const ids = new Set(changes.getByType('remove').map((change) => change.id));
    const removed = new Set(
      edges.filter((edge) => ids.has(edge.id)).map((edge) => edge.target),
    );
    if (!removed.size) return;
    onChange((current) => ({
      ...current,
      cards: current.cards.map((card) =>
        removed.has(card.id) ? makeFixed(card) : card,
      ),
    }));
    setSelectedEdgeId(null);
  }

  function validConnection({
    source,
    target,
  }: Pick<Connection, 'source' | 'target'>) {
    return (
      cards.some((card) => card.id === source) &&
      cards.some((card) => card.id === target) &&
      !isCycle(cards, source, target)
    );
  }

  function connect(connection: Connection) {
    if (!validConnection(connection)) return;
    onChange((current) => ({
      ...current,
      cards: current.cards.map((card) =>
        card.id === connection.target
          ? {
              ...card,
              timing: {
                mode: 'after',
                parentId: connection.source,
                delayMinutes:
                  card.timing.mode === 'after' ? card.timing.delayMinutes : 0,
                weekdays: card.timing.weekdays,
                notBefore:
                  card.timing.mode === 'after'
                    ? card.timing.notBefore
                    : card.timing.time || null,
              },
            }
          : card,
      ),
    }));
  }

  const ungrouped = groupItems(draft, null);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={secondaryButton} onClick={onBack}>
          <ArrowLeft size={16} />
          Tất cả nhóm
        </button>
        <GroupName
          name={chain.name}
          onRename={(name) =>
            onChange((current) => renameGroup(current, chain.id, name))
          }
        />
        <span className="text-muted-foreground text-sm">
          {cards.length + infoCards.length} việc
        </span>
      </div>
      <div
        className="border-border bg-card relative h-[75vh] min-h-[560px] min-w-0 overflow-hidden rounded-xl border"
        inert={busy}
      >
        <CardContext value={context}>
          <ReactFlow<BoardNode, Edge>
            className="light"
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={changeNodes}
            onEdgesChange={changeEdges}
            onConnect={connect}
            isValidConnection={validConnection}
            onInit={(value) => {
              instance.current = value;
            }}
            onNodeClick={(_, node) => select(node.id)}
            onEdgeClick={(_, edge) => setSelectedEdgeId(edge.id)}
            onPaneClick={() => select(null)}
            onDragOver={(event) => {
              if (!hasItem(event)) return;
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
            }}
            onDrop={(event) => {
              const item = readItem(event);
              if (!item || !instance.current) return;
              event.preventDefault();
              add(
                item,
                instance.current.screenToFlowPosition(
                  { x: event.clientX, y: event.clientY },
                  { snapToGrid: true },
                ),
              );
            }}
            defaultEdgeOptions={{
              type: 'smoothstep',
              markerEnd: { type: MarkerType.ArrowClosed },
              zIndex: 1,
            }}
            deleteKeyCode={['Delete', 'Backspace']}
            snapToGrid
            snapGrid={[20, 20]}
            fitView
            fitViewOptions={fitOptions}
          >
            <Background variant={BackgroundVariant.Dots} gap={20} />
            <Controls showInteractive={false} />
            <MiniMap pannable zoomable />
          </ReactFlow>
        </CardContext>
        <BoardDrawer
          side="left"
          title="Thêm vào nhóm"
          open={leftOpen}
          onToggle={() => setLeftOpen(!leftOpen)}
        >
          <div className="flex flex-col gap-2">
            {ungrouped.length === 0 && (
              <p className="text-muted-foreground text-sm">
                Không còn việc nào chưa thuộc nhóm.
              </p>
            )}
            {ungrouped.map((item) => (
              <ItemChip key={item.id} item={item} onClick={() => add(item)} />
            ))}
          </div>
        </BoardDrawer>
        <BoardDrawer
          side="right"
          title="Chi tiết"
          open={rightOpen}
          onToggle={() => setRightOpen(!rightOpen)}
        >
          {details ?? (
            <p className="text-muted-foreground text-sm">
              Bấm vào một thẻ để cài đặt.
            </p>
          )}
        </BoardDrawer>
      </div>
    </>
  );
}
