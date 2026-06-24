import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../database/entity/user.entity';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { ParticipantsModule } from '../participants/participants.module';

@Module({
  imports: [TypeOrmModule.forFeature([User]), ParticipantsModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService, TypeOrmModule],
})
export class UsersModule {}
