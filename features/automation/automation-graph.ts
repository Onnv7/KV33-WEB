import type { Node } from '@xyflow/react';
import type {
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

export const requiredTypes: NodeType[] = ['report_open', 'report_lock'];

export const weekdayOrder = [1, 2, 3, 4, 5, 6, 0];

export const weekdayLabels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export const maxDelayMinutes = 720;

const everyDay = () => ({
  mode: 'fixed' as const,
  time: '07:00',
  weekdays: [0, 1, 2, 3, 4, 5, 6],
});

export type CardFlowNode = Node<{ card: AutomationNode }, 'card'>;

export type FlowLink = { source: string; target: string };

export function createCard(
  type: NodeType,
  id: string,
  position: { x: number; y: number },
): AutomationNode {
  return {
    id,
    type,
    enabled: true,
    runOnFailure: requiredTypes.includes(type),
    timing: everyDay(),
    config: type === 'zalo_word_link' ? { roles: [], accountIds: [] } : {},
    x: position.x,
    y: position.y,
  };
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
    deletable: !requiredTypes.includes(card.type),
  };
}

export function toEdges(cards: AutomationNode[]) {
  const ids = new Set(cards.map((card) => card.id));
  return cards.flatMap(({ id, timing }) =>
    timing.mode === 'after' && ids.has(timing.parentId)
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

export function toFlow(view: Pick<AutomationView, 'nodes'>) {
  return { nodes: view.nodes.map(toFlowNode), edges: toEdges(view.nodes) };
}

export function fromFlow(
  nodes: Pick<CardFlowNode, 'id' | 'position'>[],
  edges: FlowLink[],
  drafts: Record<string, AutomationNode>,
): AutomationNode[] {
  const ids = new Set(nodes.map((node) => node.id));
  return nodes.map(({ id, position }) => {
    const card = drafts[id];
    const parentId = edges.find(
      (edge) => edge.target === id && ids.has(edge.source),
    )?.source;
    const timing = parentId
      ? {
          mode: 'after' as const,
          parentId,
          delayMinutes:
            card.timing.mode === 'after' ? card.timing.delayMinutes : 0,
        }
      : card.timing.mode === 'after'
        ? everyDay()
        : card.timing;
    return {
      ...card,
      timing,
      x: Math.round(position.x),
      y: Math.round(position.y),
    };
  });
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

export function validateDraft(cards: AutomationNode[], accounts?: Set<string>) {
  const drafts = cardsById(cards);
  const errors: Record<string, string> = {};
  const seen = new Set<NodeType>();
  for (const card of cards) {
    const error = seen.has(card.type)
      ? 'Mỗi loại thẻ chỉ được đặt một lần.'
      : cardError(card, drafts, accounts);
    seen.add(card.type);
    if (error) errors[card.id] = error;
  }
  for (const type of requiredTypes)
    if (!seen.has(type)) errors[type] = `Thiếu thẻ ${cardNames[type]}.`;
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
  const name = parent ? cardNames[parent.type] : 'thẻ đã xóa';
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
          ...(layout ? [Math.round(card.x), Math.round(card.y)] : []),
        ];
      })
      .sort((a, b) => String(a[0]).localeCompare(String(b[0]))),
  );
}
