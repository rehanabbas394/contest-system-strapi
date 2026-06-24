import { Injectable } from '@nestjs/common';
import { ContestParticipantService } from '../participants/participants.service';

@Injectable()
export class LeaderboardService {
  constructor(private readonly participants: ContestParticipantService) {}

  async getLeaderboard(contestId: number) {
    const rows = await this.participants.findByContest(contestId);

    return rows.map((row, index) => ({
      rank: index + 1,
      userId: row.userId,
      score: Number(row.score),
    }));
  }
}
