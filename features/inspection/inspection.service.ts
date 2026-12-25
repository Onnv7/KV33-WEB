import {
  facilityApi,
  type FacilityListParams,
} from '@/features/facility/facility.api';
import { inspectionApi } from './inspection.api';
import type {
  InspectionSchedule,
  InspectionScheduleQuery,
  RegisterInspectionPayload,
  UpdateInspectionPayload,
} from './types/inspection.types';

export type ScheduleListOptions = InspectionScheduleQuery & {
  isManager: boolean;
};

export const inspectionService = {
  importSchedules: inspectionApi.importSchedules,

  listFacilities: (params: FacilityListParams, officerId?: string) =>
    officerId
      ? facilityApi.getMyFacilityList(params, officerId)
      : facilityApi.getAllFacilityList(params),

  getRegistrationBatch: () => inspectionApi.getRegistrationBatch(),

  listSchedules: ({ isManager, accountId, ...query }: ScheduleListOptions) =>
    isManager
      ? inspectionApi.listAll({ ...query, accountId })
      : inspectionApi.listMine(query),

  getStatistics: (params: { from: string; to: string; accountId?: string }) =>
    inspectionApi.getStatistics(params),

  register: (payload: RegisterInspectionPayload) =>
    inspectionApi.register(payload),

  update: (id: string, payload: UpdateInspectionPayload) =>
    inspectionApi.update(id, payload),

  remove: (id: string) => inspectionApi.remove(id),
};

export function buildUpdatePayload(
  original: InspectionSchedule,
  next: {
    accountId?: string;
    facilityId: string;
    date: string;
    typeId: string;
    note: string;
  },
  isAdmin: boolean,
): UpdateInspectionPayload {
  const payload: UpdateInspectionPayload = {};
  const isReported = original.inspectionStatus === 'REPORTED';

  if (!isReported) {
    if (isAdmin && next.accountId && next.accountId !== original.accountId) {
      payload.accountId = next.accountId;
    }
    if (next.facilityId !== original.facility.id) {
      payload.facilityId = next.facilityId;
    }
  }

  if (next.date !== (original.inspectionDay ?? '')) {
    payload.date = next.date;
  }

  if (next.typeId !== original.type.id) {
    payload.typeId = next.typeId;
  }

  const nextNote = next.note.trim();
  const originalNote = (original.registrationNote ?? '').trim();
  if (nextNote !== originalNote) {
    payload.note = nextNote;
  }

  return payload;
}
