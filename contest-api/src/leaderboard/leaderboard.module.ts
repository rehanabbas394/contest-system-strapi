import { Module } from '@nestjs/common';
import { ParticipantsModule } from '../participants/participants.module';
import { StrapiModule } from '../strapi/strapi.module';
import { LeaderboardController } from './leaderboard.controller';
import { LeaderboardService } from './leaderboard.service';

@Module({
  imports: [ParticipantsModule, StrapiModule],
  controllers: [LeaderboardController],
  providers: [LeaderboardService],
})
export class LeaderboardModule {}
