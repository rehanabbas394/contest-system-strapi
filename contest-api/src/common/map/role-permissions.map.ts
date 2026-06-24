import { UserRole } from '../enums/contest.enum';
import { Permission } from '../enums/permission.enum';

export const RolePermissions: Record<UserRole, Permission[]> = {
  [UserRole.USER]: [
    Permission.CONTEST_READ,
    Permission.LEADERBOARD_READ,
    Permission.PRIZE_READ,
    Permission.USER_READ,
    Permission.USER_UPDATE,
  ],
  [UserRole.VIP]: [
    Permission.CONTEST_READ,
    Permission.LEADERBOARD_READ,
    Permission.PRIZE_READ,
    Permission.USER_READ,
    Permission.USER_UPDATE,
  ],
  [UserRole.ADMIN]: Object.values(Permission),
};
