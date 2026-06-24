import { UserRole } from '../enums/contest.enum';

export type TokenType = 'access' | 'refresh';

export interface AuthTokenPayload {
  sub: number;
  email: string;
  role: UserRole;
  type: TokenType;
}
