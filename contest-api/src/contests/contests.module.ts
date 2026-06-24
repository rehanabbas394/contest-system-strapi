import { Module } from '@nestjs/common';
import { ContestController } from './contests.controller';
import { ContestService } from './contests.service';
import { StrapiModule } from '../strapi/strapi.module';
import { ParticipantsModule } from '../participants/participants.module';

@Module({
  imports: [StrapiModule, ParticipantsModule],
  controllers: [ContestController],
  providers: [ContestService],
  exports: [ContestService],
})
export class ContestModule {}
