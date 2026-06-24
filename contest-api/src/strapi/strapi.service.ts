import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class StrapiService {
  private readonly baseUrl = (process.env.STRAPI_URL ?? 'http://localhost:1337').replace(/\/$/, '');

  constructor(private readonly http: HttpService) {}

  async getContests() {
    return this.request('/api/contests?populate=*');
  }

  async getContestById(id: number) {
    return this.request(`/api/contests/${id}?populate=*`);
  }

  async getContestQuestions(id: number) {
    return this.request(`/api/contests/${id}?populate[questions][populate]=options`);
  }

  async getContestWithQuestions(id: number) {
    return this.request(`/api/contests/${id}?populate[questions][populate]=options&populate[prizes]=*`);
  }

  private async request(path: string) {
    try {
      const response = await firstValueFrom(this.http.get(`${this.baseUrl}${path}`));
      return response.data;
    } catch (error) {
      const status = (error as any)?.response?.status;
      if (status === 404) {
        throw new NotFoundException('Contest not found');
      }
      throw new InternalServerErrorException('Unable to fetch contest data from Strapi');
    }
  }
}
