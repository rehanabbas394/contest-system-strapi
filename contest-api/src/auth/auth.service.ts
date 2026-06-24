import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserRole } from '../common/enums/contest.enum';
import { AuthTokens, AuthUserResponse } from '../common/interface/auth-response.interface';
import { AuthTokenPayload } from '../common/interface/auth-token-payload.interface';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { LogoutDto } from './dto/logout.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthTokens> {
    const user = await this.usersService.create({
      ...dto,
      password: await bcrypt.hash(dto.password, 12),
      role: dto.role ?? UserRole.USER,
    });

    return this.issueTokens(this.usersService.toAuthUser(user), user.id);
  }

  async login(dto: LoginDto): Promise<AuthTokens> {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.issueTokens(this.usersService.toAuthUser(user), user.id);
  }

  async refresh(dto: RefreshTokenDto): Promise<AuthTokens> {
    const payload = await this.verifyToken(dto.refreshToken, 'refresh');
    const user = await this.usersService.getOrFail(payload.sub);
    return this.issueTokens(this.usersService.toAuthUser(user), user.id);
  }

  async logout(dto: LogoutDto): Promise<{ message: string }> {
    await this.verifyToken(dto.refreshToken, 'refresh');
    return { message: 'Logged out successfully' };
  }

  async validateUser(email: string, password: string): Promise<AuthUserResponse> {
    const user = await this.usersService.findByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.usersService.toAuthUser(user);
  }

  async verifyAccessToken(token: string): Promise<AuthTokenPayload> {
    return this.jwtService.verifyAsync<AuthTokenPayload>(token);
  }

  private async verifyToken(token: string, expectedType: AuthTokenPayload['type']) {
    try {
      const payload = await this.jwtService.verifyAsync<AuthTokenPayload>(token);
      if (payload.type !== expectedType) {
        throw new UnauthorizedException(`Invalid ${expectedType} token`);
      }
      return payload;
    } catch {
      throw new UnauthorizedException(`Invalid or expired ${expectedType} token`);
    }
  }

  private async issueTokens(user: AuthUserResponse, subjectId: number): Promise<AuthTokens> {
    const payload: AuthTokenPayload = {
      sub: subjectId,
      email: user.email,
      role: user.role,
      type: 'access',
    };

    return {
      accessToken: await this.jwtService.signAsync(payload, { expiresIn: (process.env.JWT_EXPIRES_IN ?? '1d') as any }),
      refreshToken: await this.jwtService.signAsync({ ...payload, type: 'refresh' }, { expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN ?? '7d') as any }),
      user,
    };
  }
}
