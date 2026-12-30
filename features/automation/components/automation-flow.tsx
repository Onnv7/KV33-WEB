'use client';

import { useRef, useState, type DragEvent } from 'react';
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
import {
  LoadError,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { useLeaveGuard } from '@/shared/hooks/use-leave-guard';
import { useResource } from '@/shared/hooks/use-resource';
import { LeaveGuardModal } from '@/shared/ui/leave-guard-modal';
import {
  addChain,
  cardNames,
  cardsById,
  cardTypes,
  deleteChain,
  dropIntoChain,
  everyDay,
  expectedClock,
  isCycle,
  moveOutOfChain,
  renameChain,
  signature,
  toEdges,
  toFlowNode,
  validateDraft,
  type CardFlowNode,
  type Draft,
} from '../automation-graph';
import { automationApi, automationError } from '../automation.api';
import type {
  AutomationChain,
  AutomationNode,
  AutomationView,
} from '../automation.types';
import { AutomationCard, cardIcons, CardContext } from './automation-card';
import { AutomationPanel } from './automation-panel';
import { BoardDrawer } from './board-drawer';
import { ChainFrame, collapsedHeight, type ChainFlowNode } from './chain-frame';
import { ScheduleTable } from './schedule-table';

type BoardNode = CardFlowNode | ChainFlowNode;
type Edge = ReturnType<typeof toEdges>[number] & {
  selected?: boolean;
  hidden?: boolean;
};

const nodeTypes = { card: AutomationCard, chain: ChainFrame };
const dragType = 'application/automation-card';
const fitOptions = { padding: 0.24, maxZoom: 1 };
const leftKey = 'automation.leftOpen';
const rightKey = 'automation.rightOpen';

function useDrawer(key: string) {
  const [open, setOpen] = useState(() => {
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

function draftFrom(view: AutomationView): Draft {
  return { chains: view.chains, cards: view.nodes };
}

function Editor({ initial }: { initial: AutomationView }) {
  const [view, setView] = useState(initial);
  const [draft, setDraft] = useState(() => draftFrom(initial));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedChainId, setSelectedChainId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [action, setAction] = useState({ busy: false, error: '' });
  const [leftOpen, setLeftOpen] = useDrawer(leftKey);
  const [rightOpen, setRightOpen] = useDrawer(rightKey);
  const lock = useRef(false);
  const instance = useRef<ReactFlowInstance<BoardNode, Edge> | null>(null);

  const { cards, chains } = draft;
  const byId = cardsById(cards);
  const runsToday = view.runs.filter((run) => run.day === view.today);
  const errors = validateDraft(
    draft,
    new Set(view.linkedAccounts.map((account) => account.accountId)),
  );
  const invalid = Object.keys(errors).length > 0;
  const dirty =
    signature(cards) !== signature(view.nodes) ||
    JSON.stringify(chains) !== JSON.stringify(view.chains);
  const rescheduled = signature(cards, false) !== signature(view.nodes, false);
  const guard = useLeaveGuard(dirty);
  const card = selectedId ? byId[selectedId] : undefined;
  const expected = Object.fromEntries(
    cardTypes.map((type) => [
      type,
      rescheduled ? '' : expectedClock(view.expected[type]),
    ]),
  );

  function selectCard(id: string) {
    setSelectedId(id);
    setSelectedChainId(byId[id]?.chainId ?? null);
    setSelectedEdgeId(null);
    setRightOpen(true);
  }

  function updateChain(
    id: string,
    update: (chain: AutomationChain) => AutomationChain,
  ) {
    setDraft((current) => ({
      ...current,
      chains: current.chains.map((chain) =>
        chain.id === id ? update(chain) : chain,
      ),
    }));
  }

  const chainNodes: ChainFlowNode[] = chains.map((chain) => ({
    id: chain.id,
    type: 'chain',
    position: { x: chain.x, y: chain.y },
    width: chain.width,
    height: chain.collapsed ? collapsedHeight : chain.height,
    dragHandle: '.chain-header',
    selected: chain.id === selectedChainId,
    deletable: false,
    connectable: false,
    data: {
      chain,
      cards: cards.filter((item) => item.chainId === chain.id),
      runs: runsToday,
      onRename: (name) =>
        setDraft((current) => renameChain(current, chain.id, name)),
      onToggle: () =>
        updateChain(chain.id, (item) => ({
          ...item,
          collapsed: !item.collapsed,
        })),
      onDelete: () =>
        setDraft((current) => deleteChain(current, chain.id, view.expected)),
    },
  }));
  const childNodes = chains.flatMap((chain) =>
    cards
      .filter((item) => item.chainId === chain.id)
      .map((item) => ({
        ...toFlowNode(item, chain),
        selected: item.id === selectedId,
      })),
  );
  const nodes = [...chainNodes, ...childNodes];
  const visible = new Set(
    childNodes.filter((node) => !node.hidden).map((node) => node.id),
  );
  const edges: Edge[] = toEdges(cards).map((edge) => ({
    ...edge,
    selected: edge.id === selectedEdgeId,
    hidden: !visible.has(edge.source) || !visible.has(edge.target),
  }));

  async function request(
    call: () => Promise<AutomationView>,
    fallback: string,
  ) {
    if (lock.current) return false;
    lock.current = true;
    setAction({ busy: true, error: '' });
    try {
      const next = await call();
      setView(next);
      setDraft(draftFrom(next));
      setSelectedEdgeId(null);
      setAction({ busy: false, error: '' });
      return true;
    } catch (error) {
      setAction({ busy: false, error: automationError(error, fallback) });
      return false;
    } finally {
      lock.current = false;
    }
  }

  const save = () =>
    request(
      () => automationApi.save(chains, cards),
      'Không lưu được lịch chạy. Vui lòng thử lại.',
    );

  function updateCard(id: string, patch: Partial<AutomationNode>) {
    setDraft((current) => ({
      ...current,
      cards: current.cards.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    }));
  }

  function makeFixed(item: AutomationNode) {
    if (item.timing.mode !== 'after') return item;
    return { ...item, timing: everyDay() };
  }

  function changeNodes(changes: NodeChangeset<BoardNode>) {
    const positions = changes
      .getByType('position')
      .filter((change) => change.position);
    const sizes = changes
      .getByType('dimensions')
      .filter((change) => change.setAttributes);
    if (!positions.length && !sizes.length) return;
    setDraft((current) => {
      const nextChains = current.chains.map((chain) => {
        const position = positions.findLast(
          (change) => change.id === chain.id,
        )?.position;
        const size = sizes.findLast((change) => change.id === chain.id);
        const dimensions = chain.collapsed ? undefined : size?.dimensions;
        return {
          ...chain,
          ...position,
          width:
            size?.setAttributes === 'height'
              ? chain.width
              : (dimensions?.width ?? chain.width),
          height:
            size?.setAttributes === 'width'
              ? chain.height
              : (dimensions?.height ?? chain.height),
        };
      });
      const nextCards = current.cards.map((item) => {
        const position = positions.findLast(
          (change) => change.id === item.id,
        )?.position;
        if (!item.chainId || !position) return item;
        return { ...item, ...position, y: Math.max(40, position.y) };
      });
      return { chains: nextChains, cards: nextCards };
    });
  }

  function changeEdges(changes: EdgeChangeset<Edge>) {
    const ids = new Set(changes.getByType('remove').map((change) => change.id));
    const removed = new Set(
      edges.filter((edge) => ids.has(edge.id)).map((edge) => edge.target),
    );
    if (!removed.size) return;
    setDraft((current) => ({
      ...current,
      cards: current.cards.map((item) =>
        removed.has(item.id) ? makeFixed(item) : item,
      ),
    }));
    setSelectedEdgeId(null);
  }

  function validConnection({
    source,
    target,
  }: Pick<Connection, 'source' | 'target'>) {
    const chainId = byId[source]?.chainId;
    return Boolean(
      chainId &&
      chainId === byId[target]?.chainId &&
      !isCycle(cards, source, target),
    );
  }

  function connect(connection: Connection) {
    if (!validConnection(connection)) return;
    const current = byId[connection.target].timing;
    updateCard(connection.target, {
      timing: {
        mode: 'after',
        parentId: connection.source,
        delayMinutes: current.mode === 'after' ? current.delayMinutes : 0,
      },
    });
  }

  function createChain() {
    const next = addChain(draft);
    const chain = next.chains.at(-1);
    setDraft(next);
    setSelectedChainId(chain?.id ?? null);
    setSelectedEdgeId(null);
    requestAnimationFrame(() => void instance.current?.fitView(fitOptions));
  }

  function drop(event: DragEvent) {
    const id = event.dataTransfer.getData(dragType);
    if (!id || !instance.current) return;
    event.preventDefault();
    const point = instance.current.screenToFlowPosition(
      { x: event.clientX, y: event.clientY },
      { snapToGrid: false },
    );
    const target = chains.findLast(
      (chain) =>
        point.x >= chain.x &&
        point.x <= chain.x + chain.width &&
        point.y >= chain.y &&
        point.y <= chain.y + (chain.collapsed ? collapsedHeight : chain.height),
    );
    if (!target) return;
    const next = dropIntoChain(draft, id, target.id);
    if (next === draft) return;
    setDraft(next);
    setSelectedId(id);
    setSelectedChainId(target.id);
    setSelectedEdgeId(null);
    setRightOpen(true);
  }

  const boardErrors = Object.entries(errors).filter(([id]) => !visible.has(id));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground text-sm">
          Kéo thẻ vào chuỗi và nối các thẻ để đặt thứ tự chạy. Giờ tính theo giờ
          Việt Nam.
        </p>
        <div className="flex items-center gap-3">
          {dirty && (
            <span className="text-warning text-sm">
              {invalid ? 'Còn lỗi cần sửa' : 'Chưa lưu'}
            </span>
          )}
          <button
            type="button"
            disabled={!dirty || invalid || action.busy}
            onClick={save}
            className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {action.busy ? 'Đang xử lý…' : 'Lưu'}
          </button>
        </div>
      </div>
      {action.error && (
        <p role="alert" className="text-destructive text-sm">
          {action.error}
        </p>
      )}
      {boardErrors.map(([id, message]) => (
        <p key={id} role="alert" className="text-destructive text-sm">
          {byId[id] && `${cardNames[byId[id].type]} · `}
          {message}
        </p>
      ))}
      <div
        className="border-border bg-card relative h-[75vh] min-h-[560px] min-w-0 overflow-hidden rounded-xl border"
        inert={action.busy}
      >
        <CardContext
          value={{
            drafts: byId,
            errors,
            runs: view.runs,
            today: view.today,
            expected,
          }}
        >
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
            onNodeClick={(_, node) => {
              if (node.type === 'card') selectCard(node.id);
              else {
                setSelectedChainId(node.id);
                setSelectedId(null);
                setSelectedEdgeId(null);
              }
            }}
            onEdgeClick={(_, edge) => setSelectedEdgeId(edge.id)}
            onPaneClick={() => {
              setSelectedChainId(null);
              setSelectedId(null);
              setSelectedEdgeId(null);
            }}
            onDragOver={(event) => {
              if (event.dataTransfer.types.includes(dragType)) {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
              }
            }}
            onDrop={drop}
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
          title="Thẻ"
          open={leftOpen}
          onToggle={() => setLeftOpen(!leftOpen)}
        >
          <div className="flex flex-col gap-2">
            <button
              type="button"
              className={secondaryButton}
              onClick={createChain}
            >
              Tạo chuỗi
            </button>
            {cards
              .filter((item) => item.chainId === null)
              .map((item) => {
                const Icon = cardIcons[item.type];
                return (
                  <button
                    key={item.id}
                    type="button"
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData(dragType, item.id);
                      event.dataTransfer.effectAllowed = 'move';
                    }}
                    onClick={() => selectCard(item.id)}
                    className="border-border bg-card hover:border-primary/50 flex cursor-grab items-center gap-2 rounded-lg border p-2.5 text-left text-sm font-medium"
                  >
                    <Icon size={16} className="text-primary shrink-0" />
                    {cardNames[item.type]}
                  </button>
                );
              })}
          </div>
        </BoardDrawer>
        <BoardDrawer
          side="right"
          title="Chi tiết"
          open={rightOpen}
          onToggle={() => setRightOpen(!rightOpen)}
        >
          {card ? (
            <AutomationPanel
              key={card.id}
              card={card}
              parent={
                card.timing.mode === 'after'
                  ? byId[card.timing.parentId]
                  : undefined
              }
              run={view.runs.find((run) => run.type === card.type)}
              today={view.today}
              accounts={view.linkedAccounts}
              error={errors[card.id]}
              dirty={dirty}
              busy={action.busy}
              onChange={(patch) => updateCard(card.id, patch)}
              onFixed={() => updateCard(card.id, makeFixed(card))}
              onRemove={() => {
                setDraft((current) =>
                  moveOutOfChain(current, card.id, view.expected),
                );
                setSelectedEdgeId(null);
              }}
              onRerun={() =>
                request(
                  () => automationApi.rerun(card.type),
                  'Không chạy lại được. Vui lòng thử lại.',
                )
              }
            />
          ) : (
            <p className="text-muted-foreground text-sm">
              Bấm vào một thẻ để cài đặt.
            </p>
          )}
        </BoardDrawer>
      </div>
      <div inert={action.busy}>
        <ScheduleTable
          view={view}
          chains={chains}
          cards={cards}
          selectedId={selectedId}
          onSelect={selectCard}
          onChangeCard={(item) => updateCard(item.id, item)}
        />
      </div>
      <LeaveGuardModal
        open={guard.target !== null}
        busy={action.busy}
        error={action.error}
        canSave={!invalid}
        onStay={guard.stay}
        onDiscard={guard.leave}
        onSave={async () => {
          if (await save()) guard.leave();
        }}
      />
    </>
  );
}

export default function AutomationFlow() {
  const { data, error, loading, retry } = useResource(
    'automation',
    automationApi.get,
  );
  return (
    <div className="space-y-3">
      {loading && (
        <p role="status" className="text-sm">
          Đang tải lịch chạy…
        </p>
      )}
      {error && (
        <LoadError retry={retry}>Không tải được lịch chạy tự động.</LoadError>
      )}
      {data && <Editor initial={data} />}
    </div>
  );
}
