import { axiosAuth } from '../lib/axios/auth';
import { ApiPath } from '../lib/constant/api.constant';
import type { ApiResponse } from '../lib/types/api-response.types';

export type InspectionType = 'PERIODIC' | 'UNSCHEDULED';
export type InspectionStatus =
  'UPCOMING' | 'DUE_TODAY' | 'OVERDUE' | 'RESCHEDULED' | 'REPORTED';

export type RegistrationBatch = { id: string; name: string };

export type InspectionSchedule = {
  id: string;
  facility: {
    id: string;
    name: string;
    streetName?: string;
    neighborhood?: string;
    ward?: string;
  };
  inspectionDay: string | null;
  type: InspectionType;
  inspectionStatus?: InspectionStatus;
  registrationNote: string | null;
};

type ScheduleList = {
  facilityList: InspectionSchedule[];
  totalItems: number;
  totalPages: number;
};

export const inspectionApi = {
  async getRegistrationBatch() {
    const { data } = await axiosAuth.get<ApiResponse<RegistrationBatch | null>>(
      `${ApiPath.INSPECTION}/registration-batch`,
    );
    return data.data;
  },

  async listMine(page: number, pageSize: number, key: string) {
    const { data } = await axiosAuth.get<ApiResponse<ScheduleList>>(
      `${ApiPath.INSPECTION}/mine`,
      { params: { page, pageSize, key } },
    );
    return data.data;
  },

  async register(
    type: InspectionType,
    facilityId: string,
    date: string,
    note: string,
  ) {
    await axiosAuth.post<ApiResponse>(`${ApiPath.INSPECTION}/register`, {
      type,
      inspectionRegisterList: [{ facilityId, date, note }],
    });
  },
};
