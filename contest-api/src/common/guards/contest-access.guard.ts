import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Request } from 'express';
import { User } from '../../database/entity/user.entity';
import { UserRole } from '../enums/contest.enum';
import { ContestService } from '../../contests/contests.service';

@Injectable()
export class ContestAccessGuard implements CanActivate {
  constructor(private readonly contestsService: ContestService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: User }>();
    const contestId = Number(request.params.id ?? request.params.contestId);
    const contestPayload = await this.contestsService.getContestById(contestId);
    const contest = contestPayload?.data ?? contestPayload;
    const user = request.user;

    if (!contest) {
      throw new NotFoundException('Contest not found');
    }
    const contestType = contest?.attributes?.contestType ?? contest?.contestType;
    if (!user) {
      throw new ForbiddenException('Please register or login before joining contests');
    }
    if (contestType === 'NORMAL' || user.role === UserRole.ADMIN || user.role === UserRole.VIP) {
      return true;
    }

    throw new ForbiddenException('This contest is only available to VIP users');
  }
}
