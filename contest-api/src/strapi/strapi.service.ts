import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

@Injectable()
export class StrapiService {
  private readonly baseUrl = (process.env.STRAPI_URL ?? 'http://localhost:1337').replace(/\/$/, '');

  constructor(private readonly http: HttpService) {}

  async getContests() {
    return this.request(
      '/api/contests?fields[0]=title&fields[1]=description&fields[2]=contestType&fields[3]=contestStatus&fields[4]=startDate&fields[5]=endDate&populate[prizes][fields][0]=title&populate[prizes][fields][1]=description&populate[prizes][fields][2]=amount&populate[prizes][fields][3]=position',
    );
  }

  async getContestById(id: number) {
    const payload = await this.request(
      `/api/contests?filters[id][$eq]=${id}&fields[0]=title&fields[1]=description&fields[2]=contestType&fields[3]=contestStatus&fields[4]=startDate&fields[5]=endDate&fields[6]=instructions&populate[prizes][fields][0]=title&populate[prizes][fields][1]=description&populate[prizes][fields][2]=amount&populate[prizes][fields][3]=position`,
    );
    return this.pickSingle(payload, id);
  }

  async getContestQuestions(id: number) {
    return this.request(
      `/api/questions?filters[contest][id][$eq]=${id}&fields[0]=title&fields[1]=questionType&fields[2]=points`,
    );
  }

  async getContestWithQuestions(id: number) {
    const payload = await this.request(
      `/api/contests?filters[id][$eq]=${id}&fields[0]=title&fields[1]=description&fields[2]=contestType&fields[3]=contestStatus&fields[4]=startDate&fields[5]=endDate&fields[6]=instructions&populate[questions][fields][0]=title&populate[questions][fields][1]=questionType&populate[questions][fields][2]=points&populate[questions][populate][options][fields][0]=text&populate[questions][populate][options][fields][1]=isCorrect&populate[prizes][fields][0]=title&populate[prizes][fields][1]=description&populate[prizes][fields][2]=amount&populate[prizes][fields][3]=position`,
    );
    return this.pickSingle(payload, id);
  }

  private pickSingle(payload: any, id: number) {
    const contest = payload?.data?.[0];
    if (!contest) {
      throw new NotFoundException(`Contest ${id} not found`);
    }
    return {
      ...payload,
      data: contest,
    };
  }

  async getQuestionsForContest(id: number) {
    return this.request(
      `/api/questions?filters[contest][id][$eq]=${id}&fields[0]=title&fields[1]=questionType&fields[2]=points`,
    );
  }

  async getCorrectOptionsForQuestion(questionId: number) {
    return this.request(
      `/api/options?filters[question][id][$eq]=${questionId}&fields[0]=text&fields[1]=isCorrect`,
    );
  }

  private async request(path: string) {
    try {
      const response = await firstValueFrom(this.http.get(`${this.baseUrl}${path}`));
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError<any>;
      const status = axiosError.response?.status;
      if (status === 404) {
        throw new NotFoundException('Contest not found');
      }
      if (status === 403) {
        throw new ForbiddenException(
          'Strapi returned 403. Public read permissions for contest APIs are missing or disabled.',
        );
      }
      if (axiosError.code === 'ECONNREFUSED' || axiosError.code === 'ENOTFOUND' || axiosError.code === 'ECONNABORTED') {
        throw new ServiceUnavailableException(
          `Strapi is unreachable at ${this.baseUrl}. Make sure the CMS is running.`,
        );
      }
      const upstreamMessage =
        typeof axiosError.response?.data?.error === 'string'
          ? axiosError.response.data.error
          : typeof axiosError.response?.data?.message === 'string'
            ? axiosError.response.data.message
            : undefined;
      throw new InternalServerErrorException(
        upstreamMessage ? `Unable to fetch contest data from Strapi: ${upstreamMessage}` : 'Unable to fetch contest data from Strapi',
      );
    }
  }
}
