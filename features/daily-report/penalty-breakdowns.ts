import { ownerTypeMap } from '@/shared/constants/enum.constant';
import { fineText } from './penalty-values';
import type {
  FacilityGroup,
  PenaltyFilter,
  PenaltySummary,
  PenaltyTotals,
} from './types/penalty.types';

export const groupLabels = {
  '1': 'Nhóm I',
  '2': 'Nhóm II',
  none: 'Chưa phân nhóm',
};

export function groupKey(group: FacilityGroup) {
  return group === 1 ? '1' : group === 2 ? '2' : 'none';
}

export const dimensions = {
  group: 'Nhóm cơ sở',
  ownerType: 'Tổ chức/Cá nhân',
  typeId: 'Loại kiểm tra',
  officerId: 'Cán bộ',
};

export type PenaltyDimension = keyof typeof dimensions;

export function penaltyBreakdowns(data: PenaltySummary) {
  return {
    group: data.byGroup.map((row) => {
      const id = groupKey(row.group);
      return { id, name: groupLabels[id], totals: row, filter: { group: id } };
    }),
    ownerType: data.byOwnerType.map((row) => ({
      id: row.ownerType ?? 'none',
      name: row.ownerType ? ownerTypeMap[row.ownerType] : 'Chưa rõ loại',
      totals: row,
      filter: { ownerType: row.ownerType ?? ('none' as const) },
    })),
    typeId: data.byType.map((row) => ({
      id: row.id,
      name: row.name,
      totals: row,
      filter: { typeId: row.id },
    })),
    officerId: data.officers.map((row) => ({
      id: row.officerId,
      name: row.officerName,
      totals: row,
      filter: { officerId: row.officerId },
    })),
  } satisfies Record<
    PenaltyDimension,
    {
      id: string;
      name: string;
      totals: PenaltyTotals;
      filter: Partial<PenaltyFilter>;
    }[]
  >;
}

export type PenaltyBreakdowns = ReturnType<typeof penaltyBreakdowns>;

export const penaltyNumber = (value: number) => value.toLocaleString('vi-VN');

export function penaltyTotalLines(
  totals: Omit<PenaltyTotals, 'facilities'> & { facilities?: number },
) {
  return [
    ...(totals.facilities === undefined
      ? []
      : [{ label: 'Cơ sở', value: penaltyNumber(totals.facilities) }]),
    { label: 'Lượt xử phạt', value: penaltyNumber(totals.penalties) },
    {
      label: 'Tồn tại thiếu sót',
      value: penaltyNumber(totals.shortcomingCount),
    },
    { label: 'Hành vi VPHC', value: penaltyNumber(totals.violationCount) },
    { label: 'Tiền phạt', value: fineText(totals.fineMillions) },
  ];
}

export function penaltyDescription(value?: string | null) {
  return value?.trim() || 'Không có';
}
