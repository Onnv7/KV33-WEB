import {
  editableColumns,
  parseCustomDraft,
  type CustomDraft,
} from '@/features/table-column/custom-values';
import type {
  CustomValueChanges,
  TableColumn,
} from '@/features/table-column/types/table-column.types';

export function facilityRoleColumn(
  columns: TableColumn[],
  role: TableColumn['role'],
) {
  return editableColumns(columns).find((column) => column.role === role);
}

export function facilityStatusColumn(columns: TableColumn[]) {
  const column = facilityRoleColumn(columns, 'facilityStatus');
  return column?.type === 'SELECT' ? column : undefined;
}

export function facilityDraftDefaults(columns: TableColumn[]): CustomDraft {
  const column = facilityStatusColumn(columns);
  const first = column?.options.find((option) => !option.hidden);
  return column && first ? { [column.id]: first.id } : {};
}

function appendixRules(columns: TableColumn[]) {
  const column = facilityRoleColumn(columns, 'appendix');
  const appendix = column?.type === 'MULTI_DROPLIST' ? column : undefined;
  const available = (id: string) =>
    Boolean(
      appendix?.options.some((option) => option.id === id && !option.hidden),
    );
  return { appendix, available };
}

export function facilityFormColumns(
  columns: TableColumn[],
  draft: CustomDraft,
) {
  const { appendix, available } = appendixRules(columns);
  const selected = appendix ? draft[appendix.id] : undefined;
  const conditional = available('APPENDIX_3');
  const applies = Array.isArray(selected) && selected.includes('APPENDIX_3');
  return editableColumns(columns).flatMap((column) => {
    if (column.role !== 'approval' || column.type !== 'SELECT') return [column];
    if (conditional && !applies) return [];
    const hasOptions = column.options.some((option) => !option.hidden);
    return [
      { ...column, required: (column.required || conditional) && hasOptions },
    ];
  });
}

export function changeFacilityDraft(
  columns: TableColumn[],
  previous: CustomDraft,
  next: CustomDraft,
): CustomDraft {
  const { appendix, available } = appendixRules(columns);
  if (
    !appendix ||
    !available('APPENDIX_2_GROUP_1') ||
    !available('APPENDIX_2_GROUP_2')
  )
    return next;
  const selected = next[appendix.id];
  const before = previous[appendix.id];
  if (!Array.isArray(selected)) return next;
  const added = selected.find(
    (id) =>
      (id === 'APPENDIX_2_GROUP_1' || id === 'APPENDIX_2_GROUP_2') &&
      (!Array.isArray(before) || !before.includes(id)),
  );
  if (!added) return next;
  return {
    ...next,
    [appendix.id]: selected.filter(
      (id) =>
        id === added ||
        (id !== 'APPENDIX_2_GROUP_1' && id !== 'APPENDIX_2_GROUP_2'),
    ),
  };
}

export function parseFacilityDraft(
  columns: TableColumn[],
  draft: CustomDraft,
): { values: CustomValueChanges; error?: string } {
  const { appendix, available } = appendixRules(columns);
  const selected = appendix ? draft[appendix.id] : undefined;
  const groups = ['APPENDIX_2_GROUP_1', 'APPENDIX_2_GROUP_2'].filter(available);
  if (
    appendix &&
    groups.length &&
    (!Array.isArray(selected) || !groups.some((id) => selected.includes(id)))
  ) {
    return {
      values: {},
      error: `${appendix.label}: vui lòng chọn một nhóm Phụ lục II.`,
    };
  }
  if (
    appendix &&
    groups.length === 2 &&
    Array.isArray(selected) &&
    groups.every((id) => selected.includes(id))
  ) {
    return {
      values: {},
      error: `${appendix.label}: chỉ được chọn một nhóm Phụ lục II.`,
    };
  }
  const result = parseCustomDraft(facilityFormColumns(columns, draft), draft);
  const approval = facilityRoleColumn(columns, 'approval');
  if (
    approval?.type === 'SELECT' &&
    available('APPENDIX_3') &&
    (!Array.isArray(selected) || !selected.includes('APPENDIX_3'))
  ) {
    const selectedApproval = draft[approval.id];
    if (
      approval.options.some(
        (option) => !option.hidden && option.id === selectedApproval,
      )
    ) {
      result.values[approval.id] = null;
    }
  }
  return result;
}
