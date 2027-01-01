import type { Node } from '@xyflow/react';
import type {
  AutomationChain,
  AutomationNode,
  AutomationView,
  InfoCard,
  InfoCardKey,
  NodeType,
  Recipients,
} from './automation.types';

export const cardTypes: NodeType[] = [
  'figures_random',
  'report_open',
  'report_lock',
  'daily_word',
  'zalo_word_link',
];

export const cardNames: Record<NodeType, string> = {
  figures_random: 'Tạo số ngẫu nhiên',
  report_open: 'Mở báo cáo',
  report_lock: 'Khóa báo cáo',
  daily_word: 'Tạo báo cáo Word',
  zalo_word_link: 'Gửi link Word qua Zalo',
};

export const weekdayOrder = [1, 2, 3, 4, 5, 6, 0];

export const weekdayLabels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export const maxDelayMinutes = 720;

export const everyDay = () => ({
  mode: 'fixed' as const,
  time: '07:00',
  weekdays: [0, 1, 2, 3, 4, 5, 6],
});

export type CardFlowNode = Node<{ card: AutomationNode }, 'card'>;

export type Draft = {
  chains: AutomationChain[];
  cards: AutomationNode[];
  infoCards: InfoCard[];
};
type Expected = AutomationView['expected'];

function fixedAtExpected(
  card: AutomationNode,
  expected: Expected,
): AutomationNode {
  if (card.timing.mode === 'fixed') return card;
  const value = expected[card.type];
  const timestamp = value ? Date.parse(value) : NaN;
  const rounded = Number.isFinite(timestamp)
    ? new Date(Math.round(timestamp / 60_000) * 60_000).toISOString()
    : value;
  return {
    ...card,
    timing: {
      ...everyDay(),
      time: expectedClock(rounded) || '07:00',
      weekdays: card.timing.weekdays,
    },
  };
}

function freeSlot({ cards, infoCards }: Draft, chainId: string) {
  const taken = [...cards, ...infoCards].filter(
    (item) => item.chainId === chainId,
  );
  for (let index = 0; ; index++) {
    const x = 40 + (index % 3) * 280;
    const y = 40 + Math.floor(index / 3) * 200;
    if (
      !taken.some(
        (item) => Math.abs(item.x - x) < 260 && Math.abs(item.y - y) < 180,
      )
    )
      return { x, y };
  }
}

function hasGroup(draft: Draft, chainId: string | null) {
  return chainId === null || draft.chains.some((item) => item.id === chainId);
}

export function moveToGroup(
  draft: Draft,
  cardId: string,
  chainId: string | null,
  expected: Expected = {},
): Draft {
  const card = draft.cards.find((item) => item.id === cardId);
  if (!card || card.chainId === chainId || !hasGroup(draft, chainId))
    return draft;
  const position = chainId === null ? {} : freeSlot(draft, chainId);
  return {
    ...draft,
    cards: draft.cards.map((item) => {
      if (item.id === cardId)
        return {
          ...fixedAtExpected(item, expected),
          ...position,
          chainId,
        };
      return card.chainId !== null &&
        item.chainId === card.chainId &&
        item.timing.mode === 'after' &&
        item.timing.parentId === cardId
        ? fixedAtExpected(item, expected)
        : item;
    }),
  };
}

export function moveInfoToGroup(
  draft: Draft,
  key: InfoCardKey,
  chainId: string | null,
): Draft {
  const card = draft.infoCards.find((item) => item.key === key);
  if (!card || card.chainId === chainId || !hasGroup(draft, chainId))
    return draft;
  const position = chainId === null ? {} : freeSlot(draft, chainId);
  return {
    ...draft,
    infoCards: draft.infoCards.map((item) =>
      item.key === key ? { ...item, ...position, chainId } : item,
    ),
  };
}

export function removeGroup(
  draft: Draft,
  chainId: string,
  expected: Expected = {},
): Draft {
  return {
    chains: draft.chains.filter((chain) => chain.id !== chainId),
    cards: draft.cards.map((card) =>
      card.chainId === chainId
        ? { ...fixedAtExpected(card, expected), chainId: null }
        : card,
    ),
    infoCards: draft.infoCards.map((card) =>
      card.chainId === chainId ? { ...card, chainId: null } : card,
    ),
  };
}

export function renameGroup(
  draft: Draft,
  chainId: string,
  name: string,
): Draft {
  return {
    ...draft,
    chains: draft.chains.map((chain) =>
      chain.id === chainId ? { ...chain, name: name.trim() } : chain,
    ),
  };
}

export function addGroup(draft: Draft): Draft {
  const prefix = 'Nhóm mới';
  const names = new Set(
    draft.chains.map((chain) => chain.name.trim().toLowerCase()),
  );
  let number = 1;
  while (names.has(`${prefix.toLowerCase()} ${number}`)) number++;
  const chain: AutomationChain = {
    id: crypto.randomUUID(),
    name: `${prefix} ${number}`,
    x: 40,
    y: Math.max(20, ...draft.chains.map((item) => item.y + item.height)) + 20,
    width: 640,
    height: 240,
    collapsed: false,
  };
  return { ...draft, chains: [...draft.chains, chain] };
}

export function recipients(card: AutomationNode): Recipients {
  const config = card.config as Partial<Recipients>;
  return {
    roles: config.roles ?? [],
    accountIds: config.accountIds ?? [],
  };
}

export function cardsById(cards: AutomationNode[]) {
  return Object.fromEntries(cards.map((card) => [card.id, card]));
}

export function toFlowNode(card: AutomationNode): CardFlowNode {
  return {
    id: card.id,
    type: 'card',
    position: { x: card.x, y: card.y },
    data: { card },
    deletable: false,
  };
}

export function toEdges(cards: AutomationNode[]) {
  const byId = cardsById(cards);
  return cards.flatMap(({ id, chainId, timing }) =>
    timing.mode === 'after' &&
    chainId !== null &&
    byId[timing.parentId]?.chainId === chainId
      ? [
          {
            id: `${timing.parentId}-${id}`,
            source: timing.parentId,
            target: id,
            label: Number.isInteger(timing.delayMinutes)
              ? timing.delayMinutes === 0
                ? 'Ngay sau'
                : `Sau ${timing.delayMinutes} phút`
              : '',
          },
        ]
      : [],
  );
}

function inCycle(start: string, drafts: Record<string, AutomationNode>) {
  const seen = new Set<string>();
  let current = drafts[start];
  while (current?.timing.mode === 'after') {
    const { parentId } = current.timing;
    if (parentId === start) return true;
    if (seen.has(parentId)) return false;
    seen.add(parentId);
    current = drafts[parentId];
  }
  return false;
}

export function isCycle(
  cards: AutomationNode[],
  parentId: string,
  childId: string,
) {
  const drafts = cardsById(cards);
  const child = drafts[childId];
  if (!child) return false;
  drafts[childId] = {
    ...child,
    timing: {
      mode: 'after',
      parentId,
      delayMinutes: 0,
      weekdays: child.timing.weekdays,
      notBefore: null,
    },
  };
  return inCycle(childId, drafts);
}

const clockPattern = /^([01]\d|2[0-3]):[0-5]\d$/;

function toMinutes(clock: string) {
  const [hours, minutes] = clock.split(':').map(Number);
  return hours * 60 + minutes;
}

function toClock(total: number) {
  const minutes = Math.min(total, 23 * 60 + 59);
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function earliestMinutes(
  card: AutomationNode,
  drafts: Record<string, AutomationNode>,
  seen = new Set<string>(),
): number | null {
  const { timing } = card;
  if (timing.mode === 'fixed')
    return clockPattern.test(timing.time) ? toMinutes(timing.time) : null;
  const parent = drafts[timing.parentId];
  if (!parent || seen.has(card.id)) return null;
  seen.add(card.id);
  const parentAt = earliestMinutes(parent, drafts, seen);
  const afterParent =
    parentAt === null || !Number.isInteger(timing.delayMinutes)
      ? null
      : parentAt + timing.delayMinutes;
  const own =
    timing.notBefore && clockPattern.test(timing.notBefore)
      ? toMinutes(timing.notBefore)
      : null;
  if (afterParent === null) return own;
  return own === null ? afterParent : Math.max(afterParent, own);
}

export function earliestClock(
  card: AutomationNode,
  drafts: Record<string, AutomationNode>,
) {
  const minutes = earliestMinutes(card, drafts);
  return minutes === null ? null : toClock(minutes);
}

export function earlierThanParent(
  card: AutomationNode,
  drafts: Record<string, AutomationNode>,
) {
  const { timing } = card;
  if (timing.mode !== 'after' || !timing.notBefore) return null;
  const parent = drafts[timing.parentId];
  const parentAt = parent ? earliestMinutes(parent, drafts) : null;
  return parentAt !== null &&
    clockPattern.test(timing.notBefore) &&
    toMinutes(timing.notBefore) < parentAt
    ? toClock(parentAt)
    : null;
}

function cardError(
  card: AutomationNode,
  drafts: Record<string, AutomationNode>,
  accounts?: Set<string>,
) {
  const { timing } = card;
  if (!cardTypes.includes(card.type)) return 'Loại thẻ không hợp lệ.';
  if (timing.mode === 'after' && card.chainId === null)
    return `Thẻ "${cardNames[card.type]}" chưa thuộc nhóm phải có giờ cụ thể.`;
  if (!timing.weekdays.length) return 'Chọn ít nhất một thứ.';
  if (timing.weekdays.some((day) => !weekdayOrder.includes(day)))
    return 'Thứ không hợp lệ.';
  if (timing.mode === 'fixed') {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(timing.time)) return 'Chọn giờ chạy.';
  } else {
    if (timing.parentId === card.id) return 'Thẻ không thể nối vào chính nó.';
    if (!drafts[timing.parentId]) return 'Thẻ phía trước không còn tồn tại.';
    if (inCycle(card.id, drafts)) return 'Các thẻ đang nối thành vòng.';
    if (
      !Number.isInteger(timing.delayMinutes) ||
      timing.delayMinutes < 0 ||
      timing.delayMinutes > maxDelayMinutes
    )
      return `Số phút chờ phải là số nguyên từ 0 đến ${maxDelayMinutes}.`;
    if (
      timing.notBefore !== null &&
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(timing.notBefore)
    )
      return 'Chọn giờ chạy.';
    const parentAt = earlierThanParent(card, drafts);
    if (parentAt)
      return `Giờ chạy phải từ ${parentAt} trở đi (giờ của thẻ trước), hoặc hủy nối.`;
  }
  if (card.type === 'zalo_word_link') {
    const { roles, accountIds } = recipients(card);
    if (!roles.length && !accountIds.length)
      return 'Chọn ít nhất một người nhận.';
    if (accounts && accountIds.some((id) => !accounts.has(id)))
      return 'Có tài khoản nhận không còn liên kết Zalo.';
  }
  if (!Number.isFinite(card.x) || !Number.isFinite(card.y))
    return 'Vị trí thẻ không hợp lệ.';
  return '';
}

export function validateDraft(
  { chains, cards }: Draft,
  accounts?: Set<string>,
) {
  const drafts = cardsById(cards);
  const errors: Record<string, string> = {};
  const names = chains.map((chain) => chain.name.trim().toLowerCase());
  const chainIds = new Set(chains.map((chain) => chain.id));
  for (const chain of chains) {
    const name = chain.name.trim();
    if (
      !name ||
      name.length > 60 ||
      names.filter((item) => item === name.toLowerCase()).length > 1
    )
      errors[chain.id] = `Tên nhóm "${name}" không hợp lệ hoặc bị trùng.`;
  }
  const seen = new Set<NodeType>();
  for (const card of cards) {
    let error = cardError(card, drafts, accounts);
    if (seen.has(card.type)) error = 'Mỗi loại thẻ chỉ được đặt một lần.';
    else if (card.chainId !== null && !chainIds.has(card.chainId))
      error = `Thẻ "${cardNames[card.type]}" thuộc nhóm không tồn tại.`;
    else if (card.chainId !== null && card.timing.mode === 'after') {
      const parent = drafts[card.timing.parentId];
      if (parent && parent.chainId !== card.chainId)
        error = `Thẻ "${cardNames[card.type]}" chỉ nối được với thẻ cùng nhóm.`;
    }
    seen.add(card.type);
    if (error) errors[card.id] = error;
  }
  for (const type of cardTypes)
    if (!seen.has(type)) errors[type] = `Thiếu thẻ "${cardNames[type]}".`;
  return errors;
}

export function formatWeekdays(weekdays: number[]) {
  const days = weekdayOrder.filter((day) => weekdays.includes(day));
  if (days.length === 7) return 'Hằng ngày';
  const first = weekdayOrder.indexOf(days[0]);
  const consecutive = days.every(
    (day, index) => weekdayOrder[first + index] === day,
  );
  return consecutive && days.length > 2
    ? `${weekdayLabels[days[0]]}–${weekdayLabels[days[days.length - 1]]}`
    : days.map((day) => weekdayLabels[day]).join(', ');
}

export function timingText(
  card: AutomationNode,
  drafts: Record<string, AutomationNode>,
) {
  const { timing } = card;
  if (timing.mode === 'fixed')
    return `${timing.time || '--:--'} · ${formatWeekdays(timing.weekdays) || 'chưa chọn thứ'}`;
  const parent = drafts[timing.parentId];
  const name = parent ? cardNames[parent.type] : 'thẻ chưa xác định';
  const text =
    timing.delayMinutes > 0
      ? `Sau ${name} ${timing.delayMinutes} phút`
      : `Ngay sau ${name}`;
  const withTime = timing.notBefore
    ? `Lúc ${timing.notBefore}, sau ${name}`
    : text;
  const days = formatWeekdays(timing.weekdays);
  return days === 'Hằng ngày'
    ? withTime
    : `${withTime} · ${days || 'chưa chọn thứ'}`;
}

export function expectedClock(value: string | null | undefined) {
  if (!value) return '';
  if (/^\d{2}:\d{2}$/.test(value)) return value;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Ho_Chi_Minh',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
}

export function infoSignature(infoCards: InfoCard[]) {
  return JSON.stringify(
    infoCards
      .map(({ key, chainId, x, y }) => [key, chainId, x, y])
      .sort((a, b) => String(a[0]).localeCompare(String(b[0]))),
  );
}

export function signature(cards: AutomationNode[], layout = true) {
  return JSON.stringify(
    cards
      .map((card) => {
        const { timing } = card;
        const { roles, accountIds } = recipients(card);
        return [
          card.id,
          card.type,
          card.enabled,
          card.runOnFailure,
          timing.mode === 'fixed'
            ? [timing.time, [...timing.weekdays].sort()]
            : [
                timing.parentId,
                timing.delayMinutes,
                [...timing.weekdays].sort(),
                timing.notBefore,
              ],
          [...roles].sort(),
          [...accountIds].sort(),
          ...(layout ? [card.chainId, card.x, card.y] : []),
        ];
      })
      .sort((a, b) => String(a[0]).localeCompare(String(b[0]))),
  );
}
