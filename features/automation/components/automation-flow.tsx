'use client';

import { useRef, useState } from 'react';
import {
  LoadError,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { useLeaveGuard } from '@/shared/hooks/use-leave-guard';
import { useResource } from '@/shared/hooks/use-resource';
import { LeaveGuardModal } from '@/shared/ui/leave-guard-modal';
import { Modal } from '@/shared/ui/modal';
import {
  addGroup,
  cardNames,
  cardsById,
  cardTypes,
  earlierThanParent,
  earliestClock,
  expectedClock,
  infoSignature,
  moveInfoToGroup,
  moveToGroup,
  removeGroup,
  renameGroup,
  signature,
  validateDraft,
  type Draft,
} from '../automation-graph';
import { automationApi, automationError } from '../automation.api';
import type {
  AutomationNode,
  AutomationView,
  InfoCardKey,
} from '../automation.types';
import { AutomationPanel } from './automation-panel';
import { GroupBoard } from './group-board';
import type { ItemRef } from './group-items';
import { GroupOverview } from './group-overview';
import { ReminderLink } from './info-card';
import { ScheduleTable } from './schedule-table';

function draftFrom(view: AutomationView): Draft {
  return {
    chains: view.chains,
    cards: view.nodes,
    infoCards: view.infoCards,
  };
}

function Editor({ initial }: { initial: AutomationView }) {
  const [view, setView] = useState(initial);
  const [draft, setDraft] = useState(() => draftFrom(initial));
  const [openId, setOpenId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [action, setAction] = useState({ busy: false, error: '' });
  const lock = useRef(false);

  const { cards, chains, infoCards } = draft;
  const byId = cardsById(cards);
  const runsToday = view.runs.filter((run) => run.day === view.today);
  const errors = validateDraft(
    draft,
    new Set(view.linkedAccounts.map((account) => account.accountId)),
  );
  const invalid = Object.keys(errors).length > 0;
  const dirty =
    signature(cards) !== signature(view.nodes) ||
    JSON.stringify(chains) !== JSON.stringify(view.chains) ||
    infoSignature(infoCards) !== infoSignature(view.infoCards);
  const rescheduled = signature(cards, false) !== signature(view.nodes, false);
  const guard = useLeaveGuard(dirty);
  const openChain = chains.find((chain) => chain.id === openId);
  const card = selectedId ? byId[selectedId] : undefined;
  const info = infoCards.find((item) => item.key === selectedId);
  const onBoard = (item?: { chainId: string | null }) =>
    Boolean(openChain && item?.chainId === openChain.id);
  const expected = Object.fromEntries(
    cardTypes.map((type) => [
      type,
      rescheduled ? '' : expectedClock(view.expected[type]),
    ]),
  );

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
      () => automationApi.save(chains, cards, infoCards),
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

  function move(item: ItemRef, chainId: string | null) {
    setDraft((current) =>
      item.kind === 'job'
        ? moveToGroup(current, item.id, chainId, view.expected)
        : moveInfoToGroup(current, item.id as InfoCardKey, chainId),
    );
  }

  function open(chainId: string, itemId?: string) {
    setSelectedId(itemId ?? null);
    setOpenId(chainId);
  }

  function back() {
    setSelectedId(null);
    setOpenId(null);
  }

  function remove(item: ItemRef) {
    move(item, null);
    setSelectedId(null);
  }

  function selectFromTable(id: string) {
    const chainId = byId[id]?.chainId;
    if (chainId) open(chainId, id);
    else setSelectedId(id);
  }

  const hiddenErrors = Object.entries(errors).filter(
    ([id]) => !onBoard(byId[id]),
  );
  const details = card ? (
    <AutomationPanel
      key={card.id}
      card={card}
      parent={
        card.timing.mode === 'after' ? byId[card.timing.parentId] : undefined
      }
      parentTime={
        card.timing.mode === 'after' && byId[card.timing.parentId]
          ? earliestClock(byId[card.timing.parentId], byId)
          : null
      }
      earlyParent={earlierThanParent(card, byId)}
      run={view.runs.find((run) => run.type === card.type)}
      today={view.today}
      accounts={view.linkedAccounts}
      error={errors[card.id]}
      dirty={dirty}
      busy={action.busy}
      onChange={(patch) => updateCard(card.id, patch)}
      onFixed={(time) =>
        updateCard(card.id, {
          timing: { mode: 'fixed', time, weekdays: card.timing.weekdays },
        })
      }
      onRemove={() => remove({ kind: 'job', id: card.id })}
      onRerun={() =>
        request(
          () => automationApi.rerun(card.type),
          'Không chạy lại được. Vui lòng thử lại.',
        )
      }
    />
  ) : info ? (
    <div className="space-y-4 text-sm">
      <h2 className="text-base font-semibold">{info.label}</h2>
      <p>{info.summary}</p>
      {info.kind === 'reminder' && <ReminderLink />}
      {info.chainId !== null && (
        <button
          type="button"
          className={secondaryButton}
          onClick={() => remove({ kind: 'info', id: info.key })}
        >
          Đưa ra khỏi nhóm
        </button>
      )}
    </div>
  ) : null;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground text-sm">
          {openChain
            ? 'Nối các thẻ để đặt thứ tự chạy. Giờ tính theo giờ Việt Nam.'
            : 'Kéo việc vào nhóm, mở nhóm để chỉnh sửa. Giờ tính theo giờ Việt Nam.'}
        </p>
        <div className="flex items-center gap-3">
          {dirty && (
            <span className="text-warning text-sm">
              {invalid ? 'Còn lỗi cần sửa' : 'Chưa lưu'}
            </span>
          )}
          {!openChain && (
            <button
              type="button"
              disabled={action.busy}
              onClick={() => setDraft(addGroup)}
              className={`${secondaryButton} h-10`}
            >
              + Tạo nhóm
            </button>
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
      {hiddenErrors.map(([id, message]) => (
        <p key={id} role="alert" className="text-destructive text-sm">
          {byId[id] && `${cardNames[byId[id].type]} · `}
          {message}
        </p>
      ))}
      {openChain ? (
        <GroupBoard
          key={openChain.id}
          chain={openChain}
          draft={draft}
          context={{
            drafts: byId,
            errors,
            runs: view.runs,
            today: view.today,
            expected,
          }}
          selectedId={selectedId}
          details={onBoard(card ?? info) ? details : null}
          busy={action.busy}
          onSelect={setSelectedId}
          onChange={setDraft}
          onMove={move}
          onBack={back}
        />
      ) : (
        <div className="space-y-3" inert={action.busy}>
          <GroupOverview
            draft={draft}
            runs={runsToday}
            expected={expected}
            onRename={(chainId, name) =>
              setDraft((current) => renameGroup(current, chainId, name))
            }
            onOpen={open}
            onDelete={(chainId) =>
              setDraft((current) =>
                removeGroup(current, chainId, view.expected),
              )
            }
            onMove={move}
            onDetails={setSelectedId}
          />
          <ScheduleTable
            view={view}
            chains={chains}
            cards={cards}
            infoCards={infoCards}
            selectedId={selectedId}
            onSelect={selectFromTable}
            onChangeCard={(item) => updateCard(item.id, item)}
          />
          <Modal
            open={details !== null}
            onClose={() => setSelectedId(null)}
            title="Chi tiết"
            maxWidth="max-w-md"
            fitContent
          >
            {details}
          </Modal>
        </div>
      )}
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
