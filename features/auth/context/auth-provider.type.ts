import { Role } from '@/shared/constants/enum.constant';

export interface UserAuthData {
  accountId: string;
  mustChangePassword: boolean;
  role: Role | null;
  firstName: string;
  lastName: string;
}
export interface AuthContextValue {
  user: UserAuthData | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (data: {
    username: string;
    password: string;
    rememberMe?: boolean;
  }) => Promise<void>;

  logout: () => void;
}
