import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ParticipantStatus } from '../common/enums/contest.enum';
import { ContestParticipant } from '../database/entity/contest-participant.entity';
import { ContestWinner } from '../database/entity/contest-winner.entity';
import { ParticipantAnswer } from '../database/entity/participant-answer.entity';

@Injectable()
export class ContestParticipantService {
  constructor(
    @InjectRepository(ContestParticipant) private readonly participants: Repository<ContestParticipant>,
    @InjectRepository(ParticipantAnswer) private readonly answers: Repository<ParticipantAnswer>,
    @InjectRepository(ContestWinner) private readonly winners: Repository<ContestWinner>,
  ) {}

  findByContestAndUser(contestId: number, userId: number) {
    return this.participants.findOne({ where: { contestId, userId } });
  }

  findByContest(contestId: number) {
    return this.participants
      .createQueryBuilder('participant')
      .where('participant.contest_id = :contestId', { contestId })
      .orderBy('participant.score', 'DESC')
      .addOrderBy('participant.submitted_at', 'ASC', 'NULLS LAST')
      .addOrderBy('participant.id', 'ASC')
      .getMany();
  }

  findByUser(userId: number) {
    return this.participants.find({ where: { userId } });
  }

  findWinnersByUser(userId: number) {
    return this.winners.find({
      where: { userId },
      order: { rank: 'ASC', id: 'ASC' },
    });
  }

  saveAnswers(answers: ParticipantAnswer[]) {
    return this.answers.save(answers);
  }

  createAnswer(input: Pick<ParticipantAnswer, 'participantId' | 'questionId' | 'optionId'>) {
    return this.answers.create(input);
  }

  async join(contestId: number, userId: number) {
    const exists = await this.findByContestAndUser(contestId, userId);
    if (exists) {
      throw new ConflictException('User already joined this contest');
    }
    return this.participants.save(this.participants.create({ contestId, userId, status: ParticipantStatus.IN_PROGRESS, score: '0' }));
  }

  async submit(contestId: number, userId: number, score: number) {
    const participant = await this.findByContestAndUser(contestId, userId);
    if (!participant) throw new NotFoundException('Participant not found');
    participant.status = ParticipantStatus.SUBMITTED;
    participant.score = String(score);
    participant.submittedAt = new Date();
    return this.participants.save(participant);
  }

  hasWinners(contestId: number) {
    return this.winners.exists({ where: { contestId } });
  }

  findWinnersByContest(contestId: number) {
    return this.winners.find({ where: { contestId }, order: { rank: 'ASC', id: 'ASC' } });
  }

  async saveWinners(winners: ContestWinner[]) {
    return this.winners.save(winners);
  }
}
