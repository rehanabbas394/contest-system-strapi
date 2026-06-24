import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../../users/users.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { IS_PUBLIC_KEY } from '../decorators';
import { ROLES_KEY, PERMISSIONS_KEY } from '../decorators';
import { RolePermissions } from '../map/role-permissions.map';
import { UserRole } from '../enums';
import { Permission } from '../enums';

interface UserRequest {
  user?: {
    id: string;
    role: UserRole;
  };
}

/**
 * Backward-compatible alias for older imports.
 * New code should use JwtAuthGuard, RolesGuard and PermissionsGuard explicitly.
 */
@Injectable()
export class AuthGuard extends JwtAuthGuard implements CanActivate {
  constructor(
    reflector: Reflector,
    jwtService: JwtService,
    usersService: UsersService,
  ) {
    super(reflector, jwtService, usersService);
  }

  canActivate(context: ExecutionContext): Promise<boolean> {
    // First run parent JWT authentication
    return super.canActivate(context).then(() => {
      const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
        context.getHandler(),
        context.getClass(),
      ]);

      if (isPublic) {
        return true;
      }

      const request = context.switchToHttp().getRequest<UserRequest>();
      const user = request.user;

      // Check authentication
      if (!user) {
        throw new UnauthorizedException('Authentication required');
      }

      // Get required roles and permissions from decorators
      const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
        context.getHandler(),
        context.getClass(),
      ]);

      const requiredPermissions = this.reflector.getAllAndOverride<Permission[]>(PERMISSIONS_KEY, [
        context.getHandler(),
        context.getClass(),
      ]);

      // If no roles or permissions required, just authentication is enough
      if (!requiredRoles && !requiredPermissions) {
        return true;
      }

      const userRole = user.role;

      // Check if user has required role
      if (requiredRoles && requiredRoles.length > 0) {
        if (!requiredRoles.includes(userRole)) {
          throw new ForbiddenException('You do not have the required role to access this resource');
        }
      }

      // Check if user has required permissions
      if (requiredPermissions && requiredPermissions.length > 0) {
        const userPermissions = RolePermissions[userRole] || [];
        const hasRequiredPermission = requiredPermissions.some((permission) =>
          userPermissions.includes(permission),
        );

        if (!hasRequiredPermission) {
          throw new ForbiddenException('You do not have the required permissions to access this resource');
        }
      }

      return true;
    });
  }
}
