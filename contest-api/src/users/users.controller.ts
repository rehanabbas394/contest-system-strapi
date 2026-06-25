import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../database/entity/user.entity';
import { UsersService } from './users.service';
import { ContestParticipantService } from '../participants/participants.service';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly participants: ContestParticipantService,
  ) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current profile' })
  @ApiOkResponse()
  me(@CurrentUser() user: User) {
    return this.usersService.toAuthUser(user);
  }

  @Get('me/history')
  @ApiOperation({ summary: 'Get contest history' })
  async history(@CurrentUser() user: User) {
    const participants = await this.participants.findByUser(user.id);
    const winners = await this.participants.findWinnersByUser(user.id);

    return {
      user: this.usersService.toAuthUser(user),
      completedContests: participants.filter((participant) => participant.status === 'SUBMITTED'),
      inProgressContests: participants.filter((participant) => participant.status === 'IN_PROGRESS'),
      prizesWon: winners.map((winner) => ({
        contestId: winner.contestId,
        userId: winner.userId,
        prizeTitle: winner.prizeTitle,
        rank: winner.rank,
        createdAt: winner.createdAt,
      })),
    };
  }

  @Get('me/prizes')
  @ApiOperation({ summary: 'Get won prizes' })
  async prizes(@CurrentUser() user: User) {
    const winners = await this.participants.findWinnersByUser(user.id);
    return {
      userId: user.id,
      prizes: winners.map((winner) => ({
        contestId: winner.contestId,
        prizeTitle: winner.prizeTitle,
        rank: winner.rank,
        createdAt: winner.createdAt,
      })),
    };
  }
}
