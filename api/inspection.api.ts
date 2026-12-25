import { axiosAuth } from '../lib/axios/auth';
import { ApiPath } from '../lib/constant/api.constant';
import type {
  ImportEntry,
  ImportResult,
  InspectionOfficer,
  InspectionScheduleList,
  InspectionScheduleQuery,
  InspectionStatistics,
  RegisterInspectionPayload,
  RegistrationBatch,
  UpdateInspectionPayload,
} from '../lib/features/inspection/inspection.types';
import type { ApiResponse } from '../lib/types/api-response.types';

export type {
  InspectionFacility,
  InspectionOfficer,
  InspectionSchedule,
  InspectionScheduleList,
  InspectionScheduleQuery,
  InspectionStatistics,
  InspectionStatus,
  InspectionType,
  RegisterInspectionPayload,
  RegistrationBatch,
  UpdateInspectionPayload,
} from '../lib/features/inspection/inspection.types';

function cleanListParams(params: InspectionScheduleQuery) {
  const key = params.key?.trim();
  return {
    page: params.page,
    pageSize: params.pageSize,
    from: params.from,
    to: params.to,
    ...(key ? { key } : {}),
    ...(params.accountId ? { accountId: params.accountId } : {}),
    ...(params.statusList && params.statusList.length > 0
      ? { statusList: params.statusList }
      : {}),
  };
}

export const inspectionApi = {
  async getRegistrationBatch() {
    const { data } = await axiosAuth.get<ApiResponse<RegistrationBatch | null>>(
      `${ApiPath.INSPECTION}/registration-batch`,
    );
    return data.data;
  },

  async listMine(params: Omit<InspectionScheduleQuery, 'accountId'>) {
    const { data } = await axiosAuth.get<ApiResponse<InspectionScheduleList>>(
      `${ApiPath.INSPECTION}/mine`,
      {
        params: cleanListParams(params),
        paramsSerializer: { indexes: null },
      },
    );
    return data.data;
  },

  async listAll(params: InspectionScheduleQuery) {
    const { data } = await axiosAuth.get<ApiResponse<InspectionScheduleList>>(
      ApiPath.INSPECTION,
      {
        params: cleanListParams(params),
        paramsSerializer: { indexes: null },
      },
    );
    return data.data;
  },

  async getStatistics(params: {
    from: string;
    to: string;
    accountId?: string;
  }) {
    const { data } = await axiosAuth.get<ApiResponse<InspectionStatistics>>(
      `${ApiPath.INSPECTION}/statistics`,
      {
        params: {
          from: params.from,
          to: params.to,
          ...(params.accountId ? { accountId: params.accountId } : {}),
        },
      },
    );
    return data.data;
  },

  async getOfficers() {
    const { data } = await axiosAuth.get<ApiResponse<InspectionOfficer[]>>(
      `${ApiPath.INSPECTION}/officers`,
    );
    return data.data;
  },

  async importSchedules(entries: ImportEntry[], dryRun: boolean) {
    const { data } = await axiosAuth.post<ApiResponse<ImportResult>>(
      `${ApiPath.INSPECTION}/import`,
      { dryRun, entries },
    );
    return data.data;
  },

  async register(payload: RegisterInspectionPayload) {
    await axiosAuth.post<ApiResponse>(
      `${ApiPath.INSPECTION}/register`,
      payload,
    );
  },

  async update(id: string, payload: UpdateInspectionPayload) {
    await axiosAuth.patch<ApiResponse>(`${ApiPath.INSPECTION}/${id}`, payload);
  },

  async remove(id: string) {
    await axiosAuth.delete(`${ApiPath.INSPECTION}/${id}`);
  },
};
