import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import { AppError } from '@/shared/errors/app-error';
import type { ApiResponse } from '@/shared/types/api-response.types';
import type {
  AutomationChain,
  AutomationNode,
  AutomationView,
  InfoCard,
  NodeType,
} from './automation.types';

export const automationApi = {
  async get() {
    const { data } = await axiosAuth.get<ApiResponse<AutomationView>>(
      ApiPath.AUTOMATION,
    );
    return data.data;
  },
  async save(
    chains: AutomationChain[],
    nodes: AutomationNode[],
    infoCards: InfoCard[],
  ) {
    const { data } = await axiosAuth.put<ApiResponse<AutomationView>>(
      ApiPath.AUTOMATION,
      {
        chains,
        nodes,
        infoCards: infoCards.map(({ key, chainId, x, y }) => ({
          key,
          chainId,
          x,
          y,
        })),
      },
    );
    return data.data;
  },
  async rerun(type: NodeType) {
    const { data } = await axiosAuth.post<ApiResponse<AutomationView>>(
      `${ApiPath.AUTOMATION}/${type}/rerun`,
    );
    return data.data;
  },
};

export function automationError(error: unknown, fallback: string) {
  return error instanceof AppError && error.subErrorCode === 780
    ? error.errorMessage
    : fallback;
}
