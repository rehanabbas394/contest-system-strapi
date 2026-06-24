import { Injectable, NestMiddleware } from '@nestjs/common';
import { Response, NextFunction } from 'express';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserRequest } from '../interface';
import { UsersService } from '../../users/users.service';

export interface JwtPayload {
  sub: number;
  email: string;
  role: string;
  type?: 'access' | 'refresh';
}

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {}

  async use(req: UserRequest, res: Response, next: NextFunction) {
    try {
      // Extract token from Authorization header
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        return next();
      }

      // Verify token
      let tokenData: JwtPayload | null = null;
      try {
        const secret =
          this.configService.get<string>('JWT_SECRET') ||
          'change-me-in-production';
        tokenData = await this.jwtService.verifyAsync<JwtPayload>(token, { secret });
      } catch (error) {
        return next();
      }

      if (!tokenData || tokenData.type === 'refresh') {
        return next();
      }

      const user = await this.usersService.findById(tokenData.sub);
      if (!user) {
        return next();
      }

      req.user = user;

      next();
    } catch (error) {
      next();
    }
  }
}
