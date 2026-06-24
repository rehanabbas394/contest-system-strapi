import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ParticipantStatus } from '../../common/enums/contest.enum';

@Entity('contest_participants')
@Index(['contestId', 'userId'], { unique: true })
export class ContestParticipant {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ name: 'contest_id', type: 'bigint' })
  contestId: number;

  @Column({ name: 'user_id', type: 'bigint' })
  userId: number;

  @Column({ type: 'enum', enum: ParticipantStatus, default: ParticipantStatus.IN_PROGRESS })
  status: ParticipantStatus;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  score: string;

  @CreateDateColumn({ name: 'joined_at', type: 'timestamp' })
  joinedAt: Date;

  @Column({ name: 'submitted_at', type: 'timestamp', nullable: true })
  submittedAt?: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

}
