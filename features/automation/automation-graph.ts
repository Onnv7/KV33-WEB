import type { Node } from '@xyflow/react';
import type {
  AutomationChain,
  AutomationNode,
  AutomationView,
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

export type Draft = { chains: AutomationChain[]; cards: AutomationNode[] };
type Expected = AutomationView['expected'];

function standalone(card: AutomationNode, expected: Expected): AutomationNode {
  const value = expected[card.type];
  const timestamp = value ? Date.parse(value) : NaN;
  const rounded = Number.isFinite(timestamp)
    ? new Date(Math.round(timestamp / 60_000) * 60_000).toISOString()
    : value;
  return {
    ...card,
    chainId: null,
    timing: { ...everyDay(), time: expectedClock(rounded) || '07:00' },
  };
}

export function moveOutOfChain(
  draft: Draft,
  cardId: string,
  expected: Expected,
): Draft {
  const card = draft.cards.find((item) => item.id === cardId);
  if (!card?.chainId) return draft;
  const children = draft.cards.filter(
    (item) =>
      item.chainId === card.chainId &&
      item.timing.mode === 'after' &&
      item.timing.parentId === card.id,
  );
  const timing = card.timing;
  const first = children[0];
  return {
    ...draft,
    cards: draft.cards.map((item) => {
      if (item.id === cardId) return standalone(item, expected);
      if (!children.includes(item) || item.timing.mode !== 'after') return item;
      if (timing.mode === 'fixed' && item === first) return { ...item, timing };
      const parentId = timing.mode === 'after' ? timing.parentId : first.id;
      return { ...item, timing: { ...item.timing, parentId } };
    }),
  };
}

export function deleteChain(
  draft: Draft,
  chainId: string,
  expected: Expected,
): Draft {
  return {
    chains: draft.chains.filter((chain) => chain.id !== chainId),
    cards: draft.cards.map((card) =>
      card.chainId === chainId ? standalone(card, expected) : card,
    ),
  };
}

export function dropIntoChain(
  draft: Draft,
  cardId: string,
  chainId: string,
): Draft {
  const card = draft.cards.find((item) => item.id === cardId);
  const chain = draft.chains.find((item) => item.id === chainId);
  if (!card || card.chainId !== null || !chain) return draft;
  const members = draft.cards.filter((item) => item.chainId === chainId);
  const byId = cardsById(members);
  let tail: AutomationNode | undefined;
  let maxDepth = -1;
  for (const member of members) {
    let node = member;
    const seen = new Set([node.id]);
    while (node.timing.mode === 'after') {
      const parent = byId[node.timing.parentId];
      if (!parent || seen.has(parent.id)) break;
      seen.add(parent.id);
      node = parent;
    }
    if (node.timing.mode === 'fixed' && seen.size > maxDepth) {
      maxDepth = seen.size;
      tail = member;
    }
  }
  if (members.length && !tail) return draft;
  const nextX = tail ? Math.max(...members.map((item) => item.x)) + 280 : 20;
  const x = nextX + 260 <= Math.max(280, chain.width) ? nextX : 20;
  const y =
    x !== nextX
      ? Math.max(40, ...members.map((item) => item.y)) + 180
      : Math.max(40, tail?.y ?? 40);
  const timing = tail
    ? { mode: 'after' as const, parentId: tail.id, delayMinutes: 0 }
    : card.timing;
  return {
    chains: draft.chains.map((item) =>
      item.id === chainId
        ? {
            ...item,
            width: Math.max(item.width, x + 260),
            height: Math.max(item.height, y + 180),
            collapsed: false,
          }
        : item,
    ),
    cards: draft.cards.map((item) =>
      item.id === cardId ? { ...item, chainId, timing, x, y } : item,
    ),
  };
}

export function renameChain(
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

export function addChain(draft: Draft): Draft {
  const prefix = 'Chuỗi mới';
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

export function toFlowNode(
  card: AutomationNode,
  chain: AutomationChain,
): CardFlowNode {
  return {
    id: card.id,
    type: 'card',
    position: { x: card.x, y: card.y },
    data: { card },
    parentId: chain.id,
    extent: 'parent',
    hidden: chain.collapsed,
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
    timing: { mode: 'after', parentId, delayMinutes: 0 },
  };
  return inCycle(childId, drafts);
}

function cardError(
  card: AutomationNode,
  drafts: Record<string, AutomationNode>,
  accounts?: Set<string>,
) {
  const { timing } = card;
  if (!cardTypes.includes(card.type)) return 'Loại thẻ không hợp lệ.';
  if (timing.mode === 'after' && card.chainId === null)
    return `Thẻ "${cardNames[card.type]}" chạy riêng phải có giờ cụ thể.`;
  if (timing.mode === 'fixed') {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(timing.time)) return 'Chọn giờ chạy.';
    if (!timing.weekdays.length) return 'Chọn ít nhất một thứ.';
    if (timing.weekdays.some((day) => !weekdayOrder.includes(day)))
      return 'Thứ không hợp lệ.';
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
    const members = cards.filter((card) => card.chainId === chain.id);
    if (
      !name ||
      name.length > 60 ||
      names.filter((item) => item === name.toLowerCase()).length > 1
    )
      errors[chain.id] = `Tên chuỗi "${name}" không hợp lệ hoặc bị trùng.`;
    else if (
      members.length &&
      members.filter((card) => card.timing.mode === 'fixed').length !== 1
    )
      errors[chain.id] =
        `Chuỗi "${name}" phải có đúng một thẻ đầu có giờ cụ thể.`;
  }
  const seen = new Set<NodeType>();
  for (const card of cards) {
    let error = cardError(card, drafts, accounts);
    if (seen.has(card.type)) error = 'Mỗi loại thẻ chỉ được đặt một lần.';
    else if (card.chainId !== null && !chainIds.has(card.chainId))
      error = `Thẻ "${cardNames[card.type]}" thuộc chuỗi không tồn tại.`;
    else if (card.chainId !== null && card.timing.mode === 'after') {
      const parent = drafts[card.timing.parentId];
      if (parent && parent.chainId !== card.chainId)
        error = `Thẻ "${cardNames[card.type]}" chỉ nối được với thẻ cùng chuỗi.`;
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
  return timing.delayMinutes > 0
    ? `Sau ${name} ${timing.delayMinutes} phút`
    : `Ngay sau ${name}`;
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
            : [timing.parentId, timing.delayMinutes],
          [...roles].sort(),
          [...accountIds].sort(),
          ...(layout ? [card.chainId, card.x, card.y] : []),
        ];
      })
      .sort((a, b) => String(a[0]).localeCompare(String(b[0]))),
  );
}
