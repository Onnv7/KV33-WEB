import { ApiPath } from '@/shared/api/api-path.constant';
import { axiosAuth } from '@/shared/api/axios-auth';
import type { ApiResponse } from '@/shared/types/api-response.types';
import type { GetProfileResponse } from '@/features/profile/types/profile-response.types';
import type { Role } from '@/shared/constants/enum.constant';

export type Officer = { id: string; fullName: string };
export type Account = GetProfileResponse & { createdAt: string };
export type AccountListItem = Omit<Account, 'birthDate'>;
export type AccountInput = Pick<
  Account,
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'phoneNumber'
  | 'birthDate'
  | 'role'
  | 'rank'
>;
export type AccountPage = {
  totalItems: number;
  totalPages: number;
  accountList: AccountListItem[];
};

export type ImportAccountRow = {
  username: string;
  lastName?: string;
  firstName?: string;
  email?: string;
  phoneNumber?: string;
  rank?: string;
  birthDate?: string;
  role?: Role;
};
export type ImportCheckRow = {
  row: number;
  action: 'create' | 'update';
  error?: string;
};

export const accountApi = {
  async checkImport(rows: ImportAccountRow[]) {
    const { data } = await axiosAuth.post<ApiResponse<ImportCheckRow[]>>(
      `${ApiPath.ACCOUNT}/import/check`,
      { rows },
    );
    return data.data;
  },
  async importAccounts(rows: ImportAccountRow[]) {
    const { data } = await axiosAuth.post<
      ApiResponse<{ created: number; updated: number }>
    >(`${ApiPath.ACCOUNT}/import`, { rows });
    return data.data;
  },
  async getOfficers() {
    const { data } = await axiosAuth.get<ApiResponse<Officer[]>>(
      `${ApiPath.INSPECTION}/officers`,
    );
    return data.data;
  },
  async list(params: {
    page: number;
    pageSize: number;
    keyword: string;
    role: string;
    status: string;
  }) {
    const { data } = await axiosAuth.get<ApiResponse<AccountPage>>(
      ApiPath.ACCOUNT,
      {
        params: {
          ...params,
          role: params.role || undefined,
          status: params.status || undefined,
          keyword: params.keyword || undefined,
        },
      },
    );
    return data.data;
  },
  async listAll(filters: { keyword: string; role: string; status: string }) {
    const items = new Map<string, AccountListItem>();
    let totalPages = 1;
    for (let page = 1; page <= totalPages; page++) {
      const data = await accountApi.list({ ...filters, page, pageSize: 100 });
      totalPages = data.totalPages;
      for (const item of data.accountList) items.set(item.id, item);
    }
    return [...items.values()];
  },
  async get(id: string) {
    const { data } = await axiosAuth.get<ApiResponse<Account>>(
      `${ApiPath.ACCOUNT}/${id}`,
    );
    return data.data;
  },
  async create(body: AccountInput & { username: string; role: Role }) {
    const { data } = await axiosAuth.post<ApiResponse<unknown>>(
      `${ApiPath.AUTH}/create-account`,
      body,
    );
    return data.data;
  },
  async update(id: string, body: AccountInput & { username?: string }) {
    const { data } = await axiosAuth.patch<ApiResponse<unknown>>(
      `${ApiPath.ACCOUNT}/${id}`,
      body,
    );
    return data.data;
  },
  async setStatus(id: string, status: Account['status']) {
    const { data } = await axiosAuth.patch<ApiResponse<unknown>>(
      `${ApiPath.ACCOUNT}/${id}/status`,
      { status },
    );
    return data.data;
  },
  async resetPassword(id: string) {
    const { data } = await axiosAuth.patch<ApiResponse<unknown>>(
      `${ApiPath.AUTH}/${id}/reset-password`,
    );
    return data.data;
  },
};
