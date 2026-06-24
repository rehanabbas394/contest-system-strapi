import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContestParticipant } from '../database/entity/contest-participant.entity';
import { ParticipantAnswer } from '../database/entity/participant-answer.entity';
import { User } from '../database/entity/user.entity';
import { ContestParticipantService } from './participants.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, ContestParticipant, ParticipantAnswer])],
  providers: [ContestParticipantService],
  exports: [ContestParticipantService],
})
export class ParticipantsModule {}
