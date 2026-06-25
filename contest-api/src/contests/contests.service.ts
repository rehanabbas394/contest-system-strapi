import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { StrapiService } from '../strapi/strapi.service';
import { ContestParticipantService } from '../participants/participants.service';
import { UserRole } from '../common/enums/contest.enum';
import { ParticipantAnswer } from '../database/entity/participant-answer.entity';

@Injectable()
export class ContestService {
  constructor(
    private readonly strapi: StrapiService,
    private readonly participants: ContestParticipantService,
  ) {}

  getContests() {
    return this.strapi.getContests();
  }

  getContestById(id: number) {
    return this.strapi.getContestById(id);
  }

  getContestQuestions(id: number) {
    return this.strapi.getContestQuestions(id);
  }

  getContestWithQuestions(id: number) {
    return this.strapi.getContestWithQuestions(id);
  }

  async joinContest(contestId: number, user: { id: number; role: UserRole }) {
    const contestPayload = await this.getContestById(contestId);
    const contest = contestPayload?.data ?? contestPayload;
    const contestType = contest?.attributes?.contestType ?? contest?.contestType;
    const contestStatus = contest?.attributes?.contestStatus ?? contest?.attributes?.status ?? contest?.contestStatus ?? contest?.status;
    const startDate = contest?.attributes?.startDate ? new Date(contest.attributes.startDate) : null;
    const endDate = contest?.attributes?.endDate ? new Date(contest.attributes.endDate) : null;
    if (!contest) {
      throw new NotFoundException('Contest not found');
    }
    if (contestStatus !== 'ACTIVE') {
      throw new ForbiddenException('Contest is not active');
    }
    const now = new Date();
    if ((startDate && now < startDate) || (endDate && now > endDate)) {
      throw new ForbiddenException('Contest is not active');
    }
    if (contestType === 'VIP' && user.role === UserRole.USER) {
      throw new ForbiddenException('This contest is only available to VIP users');
    }
    return this.participants.join(contestId, user.id);
  }

  async submitContest(contestId: number, user: { id: number }, answers: { questionId: number; selectedOptionIds: number[] }[]) {
    const [contestPayload, questionsPayload] = await Promise.all([
      this.getContestWithQuestions(contestId),
      this.strapi.getQuestionsForContest(contestId),
    ]);
    const contest = contestPayload?.data ?? contestPayload;
    const questions = questionsPayload?.data ?? [];

    const participant = await this.participants.findByContestAndUser(contestId, user.id);
    if (!participant) {
      throw new NotFoundException('Participant not found');
    }

    const answerRows: ParticipantAnswer[] = [];
    let score = 0;

    for (const answer of answers) {
      const question = questions.find((q: any) => Number(q.id) === Number(answer.questionId));
      if (!question) continue;

      const optionsPayload = await this.strapi.getCorrectOptionsForQuestion(answer.questionId);
      const options = optionsPayload?.data ?? [];
      const correctIds = options
        .filter((option: any) => option.attributes?.isCorrect ?? option.isCorrect)
        .map((option: any) => Number(option.id))
        .sort((a: number, b: number) => a - b);
      const selectedIds = [...answer.selectedOptionIds].map(Number).sort((a, b) => a - b);
      const questionType = question.attributes?.questionType ?? question.questionType;
      const points = Number(question.attributes?.points ?? question.points ?? 1);
      const isCorrect =
        correctIds.length > 0 &&
        correctIds.length === selectedIds.length &&
        correctIds.every((id: number, index: number) => id === selectedIds[index]);

      if (isCorrect) score += points;
      console.log(`Question ID: ${answer.questionId}, Correct IDs: ${correctIds}, Selected IDs: ${selectedIds}, Is Correct: ${isCorrect}, Points: ${points}`);
      for (const optionId of answer.selectedOptionIds) {
        answerRows.push(this.participants.createAnswer({
          participantId: participant.id,
          questionId: answer.questionId,
          optionId,
        }));
      }
    }

    await this.participants.saveAnswers(answerRows);
    await this.participants.submit(contestId, user.id, score);
    return { score };
  }

  async getContestLeaderboard(contestId: number) {
    return this.participants.findByContest(contestId);
  }
}
