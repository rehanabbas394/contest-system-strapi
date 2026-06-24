import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ParticipantStatus } from '../common/enums/contest.enum';
import { ContestParticipant } from '../database/entity/contest-participant.entity';
import { ParticipantAnswer } from '../database/entity/participant-answer.entity';

@Injectable()
export class ContestParticipantService {
  constructor(
    @InjectRepository(ContestParticipant) private readonly participants: Repository<ContestParticipant>,
    @InjectRepository(ParticipantAnswer) private readonly answers: Repository<ParticipantAnswer>,
  ) {}

  findByContestAndUser(contestId: number, userId: number) {
    return this.participants.findOne({ where: { contestId, userId } });
  }

  findByContest(contestId: number) {
    return this.participants.find({ where: { contestId } });
  }

  findByUser(userId: number) {
    return this.participants.find({ where: { userId } });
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
}
