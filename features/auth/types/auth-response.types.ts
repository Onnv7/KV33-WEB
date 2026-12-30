export interface LoginResponse {
  accessToken: string;
  accountId: string;
  mustChangePassword: boolean;
}

export interface RefreshTokenResponse {
  accessToken: string;
  accountId: string;
}
