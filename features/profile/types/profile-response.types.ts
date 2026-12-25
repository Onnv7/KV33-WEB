import { Role } from '@/shared/constants/enum.constant';

export interface GetProfileResponse {
  id: string;
  roles: Role[];
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  birthDate: Date;
}
