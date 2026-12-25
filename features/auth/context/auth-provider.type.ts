import { Role } from '@/shared/constants/enum.constant';

export interface UserAuthData {
  accountId: string;
  roles: Role[];
  firstName: string;
  lastName: string;
}
export interface AuthContextValue {
  user: UserAuthData | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (data: { username: string; password: string }) => Promise<void>;

  logout: () => void;
}
