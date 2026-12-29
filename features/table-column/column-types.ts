import {
  AlignLeft,
  AtSign,
  Banknote,
  Calculator,
  CalendarClock,
  CalendarDays,
  ChevronDown,
  Clock,
  Hash,
  Link,
  ListChecks,
  ListFilter,
  MapPin,
  Percent,
  Phone,
  SquareCheck,
  Tag,
  Type,
  type LucideIcon,
} from 'lucide-react';
import type { ColumnType } from './types/table-column.types';

type TypeInfo = { label: string; hint: string; icon: LucideIcon };

export const columnTypeInfo: Record<ColumnType, TypeInfo> = {
  TEXT: { label: 'Chữ ngắn', hint: 'Số biên bản, tên người', icon: Type },
  LONG_TEXT: { label: 'Đoạn văn', hint: 'Ghi chú nhiều dòng', icon: AlignLeft },
  PHONE: { label: 'Điện thoại', hint: '0912 345 678', icon: Phone },
  EMAIL: { label: 'Email', hint: 'ten@coquan.vn', icon: AtSign },
  URL: { label: 'Liên kết', hint: 'https://…, bấm mở được', icon: Link },
  LOCATION: {
    label: 'Vị trí (tọa độ)',
    hint: '10.7769, 106.7009 hoặc link Google Maps',
    icon: MapPin,
  },
  INTEGER: { label: 'Số nguyên', hint: 'Số lượng: 12', icon: Hash },
  NUMBER: { label: 'Số thập phân', hint: 'Diện tích: 12,5', icon: Calculator },
  MONEY: { label: 'Số tiền', hint: '2.000.000 đ', icon: Banknote },
  PERCENT: { label: 'Phần trăm', hint: '0 đến 100%', icon: Percent },
  DATE: { label: 'Ngày', hint: '26/12/2026', icon: CalendarDays },
  TIME: { label: 'Giờ', hint: '08:30', icon: Clock },
  DATETIME: {
    label: 'Ngày giờ',
    hint: '26/12/2026 08:30',
    icon: CalendarClock,
  },
  ENUM: { label: 'Enum', hint: 'Chọn một, nhãn màu', icon: Tag },
  SELECT: {
    label: 'Droplist',
    hint: 'Chọn một, xổ xuống',
    icon: ChevronDown,
  },
  MULTI_DROPLIST: {
    label: 'Droplist nhiều mục',
    hint: 'Chọn nhiều, xổ xuống',
    icon: ListFilter,
  },
  BOOLEAN: { label: 'Checkbox', hint: 'Một ô: Có/Không', icon: SquareCheck },
  MULTI_SELECT: {
    label: 'Checkbox nhiều mục',
    hint: 'Tích nhiều ô',
    icon: ListChecks,
  },
};

export const columnTypeGroups: { label: string; types: ColumnType[] }[] = [
  {
    label: 'Chữ',
    types: ['TEXT', 'LONG_TEXT', 'PHONE', 'EMAIL', 'URL', 'LOCATION'],
  },
  { label: 'Số', types: ['INTEGER', 'NUMBER', 'MONEY', 'PERCENT'] },
  { label: 'Thời gian', types: ['DATE', 'TIME', 'DATETIME'] },
  {
    label: 'Lựa chọn',
    types: ['ENUM', 'SELECT', 'MULTI_DROPLIST', 'BOOLEAN', 'MULTI_SELECT'],
  },
];

const oneOf =
  (...types: ColumnType[]) =>
  (type: ColumnType | null) =>
    type !== null && types.includes(type);

export const isNumeric = oneOf('INTEGER', 'NUMBER', 'MONEY', 'PERCENT');
export const isMultiple = oneOf('MULTI_SELECT', 'MULTI_DROPLIST');
export const isChoice = oneOf(
  'ENUM',
  'SELECT',
  'MULTI_SELECT',
  'MULTI_DROPLIST',
);

export const supportsUnique = oneOf('TEXT', 'PHONE', 'EMAIL', 'URL', 'INTEGER');
export const supportsMinMax = isNumeric;
export function maxLengthLimit(type: ColumnType | null): number | undefined {
  if (type === 'TEXT') return 255;
  if (type === 'LONG_TEXT') return 2000;
  return undefined;
}
