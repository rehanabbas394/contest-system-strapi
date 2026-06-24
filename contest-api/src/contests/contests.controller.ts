import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ContestService } from './contests.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../database/entity/user.entity';
import { SubmitContestDto } from './dto';

@ApiTags('Contests')
@Controller('contests')
export class ContestController {
  constructor(private readonly contestService: ContestService) {}

  @Get()
  @ApiOperation({ summary: 'Get contests from Strapi' })
  getContests() {
    return this.contestService.getContests();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get contest by id from Strapi' })
  getContest(@Param('id', ParseIntPipe) id: number) {
    return this.contestService.getContestById(id);
  }

  @Get(':id/questions')
  @ApiOperation({ summary: 'Get contest questions without correct answers' })
  async getQuestions(@Param('id', ParseIntPipe) id: number) {
    const payload = await this.contestService.getContestQuestions(id);
    return this.sanitizeContestQuestions(payload);
  }

  @Post(':id/join')
  @ApiOperation({ summary: 'Join a contest' })
  joinContest(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: User) {
    return this.contestService.joinContest(id, user);
  }

  @Post(':id/submit')
  @ApiOperation({ summary: 'Submit contest answers' })
  submitContest(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
    @Body() dto: SubmitContestDto,
  ) {
    return this.contestService.submitContest(id, user, dto.answers);
  }

  private sanitizeContestQuestions(payload: any) {
    const contest = payload?.data ?? payload;
    const questions = contest?.attributes?.questions?.data ?? contest?.questions?.data ?? [];
    return {
      ...payload,
      data: {
        ...contest,
        attributes: {
          ...contest?.attributes,
          questions: questions.map((question: any) => ({
            ...question,
            attributes: {
              ...question.attributes,
              options: (question.attributes?.options?.data ?? []).map((option: any) => {
                const { isCorrect, ...rest } = option.attributes ?? {};
                return { ...option, attributes: rest };
              }),
            },
          })),
        },
      },
    };
  }
}
