import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../database/entity/user.entity';
import { UsersService } from './users.service';
import { ContestParticipantService } from '../participants/participants.service';

@ApiTags('Users')
@ApiBearerAuth()
@Controller()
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
    return {
      user: this.usersService.toAuthUser(user),
      completedContests: [],
      inProgressContests: await this.participants.findByUser(user.id),
      prizesWon: [],
    };
  }

  @Get('me/prizes')
  @ApiOperation({ summary: 'Get won prizes' })
  prizes(@CurrentUser() user: User) {
    return { userId: user.id, prizes: [] };
  }
}
