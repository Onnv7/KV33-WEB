'use client';

import { useRef, useState, type DragEvent } from 'react';
import Link from 'next/link';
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
import { LoadError } from '@/features/daily-report/components/report-controls';
import { RouteConstant } from '@/shared/constants/route.constant';
import { useLeaveGuard } from '@/shared/hooks/use-leave-guard';
import { useResource } from '@/shared/hooks/use-resource';
import { LeaveGuardModal } from '@/shared/ui/leave-guard-modal';
import {
  cardNames,
  cardsById,
  cardTypes,
  createCard,
  expectedClock,
  fromFlow,
  isCycle,
  signature,
  toEdges,
  toFlowNode,
  validateDraft,
  type CardFlowNode,
  type FlowLink,
} from '../automation-graph';
import { automationApi, automationError } from '../automation.api';
import type {
  AutomationNode,
  AutomationView,
  NodeType,
} from '../automation.types';
import { AutomationCard, cardIcons, CardContext } from './automation-card';
import { AutomationPanel } from './automation-panel';

type Board = {
  nodes: CardFlowNode[];
  drafts: Record<string, AutomationNode>;
  edgeId: string | null;
};

type Edge = ReturnType<typeof toEdges>[number] & { selected?: boolean };

const nodeTypes = { card: AutomationCard };
const dragType = 'application/x-automation-card';
const fitOptions = { maxZoom: 1, padding: '6%' as const };

function boardFrom(view: AutomationView, selectedId?: string): Board {
  return {
    nodes: view.nodes.map((card) => ({
      ...toFlowNode(card),
      selected: card.id === selectedId,
    })),
    drafts: cardsById(view.nodes),
    edgeId: null,
  };
}

function cardsOf({ nodes, drafts }: Board) {
  return fromFlow(nodes, toEdges(Object.values(drafts)), drafts);
}

function relink(board: Board, nodes: CardFlowNode[], edges: FlowLink[]): Board {
  return {
    ...board,
    nodes,
    drafts: cardsById(fromFlow(nodes, edges, board.drafts)),
  };
}

function newId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (digit) =>
    (
      Number(digit) ^
      (crypto.getRandomValues(new Uint8Array(1))[0] &
        (15 >> (Number(digit) / 4)))
    ).toString(16),
  );
}

function Editor({ initial }: { initial: AutomationView }) {
  const [view, setView] = useState(initial);
  const [board, setBoard] = useState(() => boardFrom(initial));
  const [action, setAction] = useState({ busy: false, error: '' });
  const lock = useRef(false);
  const instance = useRef<ReactFlowInstance<CardFlowNode, Edge> | null>(null);

  const cards = cardsOf(board);
  const drafts = cardsById(cards);
  const errors = validateDraft(
    cards,
    new Set(view.linkedAccounts.map((account) => account.accountId)),
  );
  const invalid = Object.keys(errors).length > 0;
  const dirty = signature(cards) !== signature(view.nodes);
  const rescheduled = signature(cards, false) !== signature(view.nodes, false);
  const guard = useLeaveGuard(dirty);
  const selected = board.nodes.find((node) => node.selected);
  const card = selected && drafts[selected.id];
  const expected = Object.fromEntries(
    cardTypes.map((type) => [
      type,
      rescheduled ? '' : expectedClock(view.expected[type]),
    ]),
  );
  const edges: Edge[] = toEdges(cards).map((edge) => ({
    ...edge,
    selected: edge.id === board.edgeId,
  }));

  async function request(
    call: () => Promise<AutomationView>,
    fallback: string,
    apply: (next: AutomationView) => void,
  ) {
    if (lock.current) return false;
    lock.current = true;
    setAction({ busy: true, error: '' });
    try {
      apply(await call());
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
      () => automationApi.save(cards),
      'Không lưu được lịch chạy. Vui lòng thử lại.',
      (next) => {
        setView(next);
        setBoard(boardFrom(next, selected?.id));
      },
    );

  function updateCard(id: string, patch: Partial<AutomationNode>) {
    setBoard((current) => ({
      ...current,
      drafts: {
        ...current.drafts,
        [id]: { ...current.drafts[id], ...patch },
      },
    }));
  }

  function changeNodes(changes: NodeChangeset<CardFlowNode>) {
    setBoard((current) => {
      const nodes = changes.applyTo(current.nodes);
      return nodes.length < current.nodes.length
        ? relink(current, nodes, toEdges(Object.values(current.drafts)))
        : { ...current, nodes };
    });
  }

  function changeEdges(changes: EdgeChangeset<Edge>) {
    setBoard((current) => {
      const before = toEdges(Object.values(current.drafts)).map(
        (edge): Edge => ({ ...edge, selected: edge.id === current.edgeId }),
      );
      const after = changes.applyTo(before);
      const next =
        after.length < before.length
          ? relink(current, current.nodes, after)
          : current;
      return {
        ...next,
        edgeId: after.find((edge) => edge.selected)?.id ?? null,
      };
    });
  }

  function connect({ source, target }: Connection) {
    setBoard((current) =>
      relink(current, current.nodes, [
        ...toEdges(Object.values(current.drafts)).filter(
          (edge) => edge.target !== target,
        ),
        { source, target },
      ]),
    );
  }

  function addCard(type: NodeType, position?: { x: number; y: number }) {
    if (cards.some((item) => item.type === type)) return;
    const added = createCard(
      type,
      newId(),
      position ?? {
        x: cards.length ? Math.min(...cards.map((item) => item.x)) : 0,
        y: cards.length ? Math.max(...cards.map((item) => item.y)) + 180 : 0,
      },
    );
    setBoard((current) => ({
      nodes: [
        ...current.nodes.map((node) => ({ ...node, selected: false })),
        { ...toFlowNode(added), selected: true },
      ],
      drafts: { ...current.drafts, [added.id]: added },
      edgeId: null,
    }));
    if (!position)
      requestAnimationFrame(() => instance.current?.fitView(fitOptions));
  }

  function removeCard(id: string) {
    setBoard((current) =>
      relink(
        current,
        current.nodes.filter((node) => node.id !== id),
        toEdges(Object.values(current.drafts)),
      ),
    );
  }

  function makeFixed(id: string) {
    setBoard((current) =>
      relink(
        current,
        current.nodes,
        toEdges(Object.values(current.drafts)).filter(
          (edge) => edge.target !== id,
        ),
      ),
    );
  }

  function drop(event: DragEvent) {
    const type = event.dataTransfer.getData(dragType) as NodeType;
    if (!cardTypes.includes(type) || !instance.current) return;
    event.preventDefault();
    addCard(
      type,
      instance.current.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      }),
    );
  }

  const boardErrors = Object.entries(errors).filter(([key]) => !drafts[key]);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground text-sm">
          Kéo mũi tên giữa các thẻ để đặt thứ tự chạy. Giờ tính theo giờ Việt
          Nam.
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
      {boardErrors.map(([key, message]) => (
        <p key={key} role="alert" className="text-destructive text-sm">
          {message}
        </p>
      ))}
      <div className="flex flex-col gap-3 xl:flex-row">
        <aside className="flex flex-wrap gap-2 xl:w-48 xl:shrink-0 xl:flex-col xl:flex-nowrap">
          {cardTypes.map((type) => {
            const Icon = cardIcons[type];
            const used = cards.some((item) => item.type === type);
            return (
              <button
                key={type}
                type="button"
                disabled={used || action.busy}
                draggable={!used && !action.busy}
                onDragStart={(event) =>
                  event.dataTransfer.setData(dragType, type)
                }
                onClick={() => addCard(type)}
                className="border-border bg-card hover:border-primary/50 flex items-center gap-2 rounded-lg border p-2.5 text-left text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon size={16} className="text-primary shrink-0" />
                {cardNames[type]}
              </button>
            );
          })}
        </aside>
        <div
          className="border-border bg-card h-[65vh] min-h-112 min-w-0 shrink-0 overflow-hidden rounded-xl border xl:flex-1 xl:shrink"
          onDragOver={(event) => event.preventDefault()}
          onDrop={drop}
          inert={action.busy}
        >
          <CardContext
            value={{
              drafts,
              errors,
              runs: view.runs,
              today: view.today,
              expected,
            }}
          >
            <ReactFlow<CardFlowNode, Edge>
              className="light"
              nodes={board.nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              onNodesChange={changeNodes}
              onEdgesChange={changeEdges}
              onConnect={connect}
              isValidConnection={({ source, target }) =>
                !isCycle(cards, source, target)
              }
              onInit={(value) => {
                instance.current = value;
              }}
              defaultEdgeOptions={{
                type: 'smoothstep',
                markerEnd: { type: MarkerType.ArrowClosed },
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
        </div>
        <aside
          className="border-border bg-card rounded-xl border p-4 xl:max-h-[65vh] xl:w-80 xl:shrink-0 xl:overflow-y-auto"
          inert={action.busy}
        >
          {card ? (
            <AutomationPanel
              key={card.id}
              card={card}
              parent={
                card.timing.mode === 'after'
                  ? drafts[card.timing.parentId]
                  : undefined
              }
              run={view.runs.find((run) => run.type === card.type)}
              today={view.today}
              accounts={view.linkedAccounts}
              error={errors[card.id]}
              dirty={dirty}
              busy={action.busy}
              onChange={(patch) => updateCard(card.id, patch)}
              onFixed={() => makeFixed(card.id)}
              onRemove={() => removeCard(card.id)}
              onRerun={() =>
                request(
                  () => automationApi.rerun(card.type),
                  'Không chạy lại được. Vui lòng thử lại.',
                  (next) => {
                    setView(next);
                    setBoard(boardFrom(next, card.id));
                  },
                )
              }
            />
          ) : (
            <p className="text-muted-foreground text-sm">
              Bấm vào một thẻ để cài đặt.
            </p>
          )}
        </aside>
      </div>
      <details className="border-border bg-card rounded-xl border p-4 text-sm">
        <summary className="cursor-pointer font-medium">Việc hệ thống</summary>
        <ul className="divide-border mt-2 divide-y">
          {view.systemJobs.map((job) => (
            <li key={job.name} className="py-2">
              <p className="font-medium">
                {job.name}{' '}
                <span className="text-muted-foreground font-normal">
                  · {job.schedule}
                </span>
              </p>
              <p className="text-muted-foreground">{job.description}</p>
            </li>
          ))}
        </ul>
      </details>
      <p className="text-sm">
        Nhắc hẹn Zalo theo người →{' '}
        <Link
          href={RouteConstant.dashboard.notify.zaloConfiguration}
          className="text-primary font-medium hover:underline"
        >
          Cấu hình Zalo
        </Link>
      </p>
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
