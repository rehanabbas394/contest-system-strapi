import { Injectable, NotFoundException } from '@nestjs/common';
import { StrapiService } from '../strapi/strapi.service';
import { ContestParticipantService } from '../participants/participants.service';
import { ContestWinner } from '../database/entity/contest-winner.entity';

@Injectable()
export class LeaderboardService {
  constructor(
    private readonly participants: ContestParticipantService,
    private readonly strapi: StrapiService,
  ) {}

  async getLeaderboard(contestId: number) {
    await this.ensureContestWinners(contestId);
    const rows = await this.participants.findByContest(contestId);

    return rows.map((row, index) => ({
      rank: index + 1,
      userId: row.userId,
      score: Number(row.score),
    }));
  }

  private async ensureContestWinners(contestId: number) {
    const contestPayload = await this.strapi.getContestById(contestId);
    const contest = contestPayload?.data ?? contestPayload;
    const contestStatus = contest?.attributes?.contestStatus ?? contest?.contestStatus;
    if (contestStatus !== 'ENDED') {
      return;
    }

    const existing = await this.participants.findWinnersByContest(contestId);
    if (existing.length > 0) {
      return;
    }

    const prizes = contest?.attributes?.prizes?.data ?? contest?.prizes ?? [];
    if (!Array.isArray(prizes) || prizes.length === 0) {
      return;
    }

    const leaderboard = await this.participants.findByContest(contestId);
    const winners = leaderboard.slice(0, prizes.length).map((participant, index) => {
      const prize = prizes[index];
      const prizeTitle = prize?.attributes?.title ?? prize?.title;
      if (!prizeTitle) {
        throw new NotFoundException(`Prize ${index + 1} is missing for contest ${contestId}`);
      }

      return {
        contestId,
        userId: participant.userId,
        prizeTitle,
        rank: index + 1,
      } as ContestWinner;
    });

    await this.participants.saveWinners(winners);
  }
}
