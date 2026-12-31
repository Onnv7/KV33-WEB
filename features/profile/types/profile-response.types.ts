import { Role } from '@/shared/constants/enum.constant';

export interface GetProfileResponse {
  id: string;
  username: string;
  mustChangePassword: boolean;
  role: Role | null;
  firstName: string;
  lastName: string;
  email: string | null;
  phoneNumber: string | null;
  rank: string | null;
  birthDate: string | null;
  status: 'ACTIVE' | 'INACTIVE';
}

export type ProfileUpdate = Pick<
  GetProfileResponse,
  'email' | 'phoneNumber' | 'birthDate' | 'rank'
>;
