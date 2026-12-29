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

export function parseFacilityDraft(
  columns: TableColumn[],
  draft: CustomDraft,
): { values: CustomValueChanges; error?: string } {
  const { appendix, available } = appendixRules(columns);
  const selected = appendix ? draft[appendix.id] : undefined;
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
