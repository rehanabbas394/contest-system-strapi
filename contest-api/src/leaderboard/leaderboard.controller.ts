import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { LeaderboardService } from './leaderboard.service';

@ApiTags('Leaderboard')
@Controller('leaderboard')
export class LeaderboardController {
  constructor(private readonly leaderboardService: LeaderboardService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get contest leaderboard' })
  getLeaderboard(@Param('id', ParseIntPipe) id: number) {
    return this.leaderboardService.getLeaderboard(id);
  }
}
