import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';
import type {
  FiguresDay,
  FiguresSaveBody,
  FiguresSummary,
} from './types/figures.types';
import type { DateRange } from './types/report.types';

export const figuresApi = {
  async day(day: string) {
    const { data } = await axiosAuth.get<ApiResponse<FiguresDay>>(
      ApiPath.FIGURES,
      { params: { day } },
    );
    return data.data;
  },
  async save(day: string, body: FiguresSaveBody) {
    const { data } = await axiosAuth.put<ApiResponse<FiguresDay>>(
      `${ApiPath.FIGURES}/${encodeURIComponent(day)}`,
      body,
    );
    return data.data;
  },
  async summary({ from, to }: DateRange) {
    const { data } = await axiosAuth.get<ApiResponse<FiguresSummary>>(
      `${ApiPath.FIGURES}/summary`,
      { params: { from, to } },
    );
    return data.data;
  },
};
