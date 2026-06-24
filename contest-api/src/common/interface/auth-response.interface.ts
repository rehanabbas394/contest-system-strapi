import { UserRole } from '../enums/contest.enum';

export interface AuthUserResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: AuthUserResponse;
}
