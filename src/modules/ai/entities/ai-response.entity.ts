import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Ticket } from '../../tickets/entities/ticket.entity';

export enum AIResponseStatus {
  DRAFT = 'draft',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

@Entity('ai_responses')
export class AIResponse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  ticketId: string;

  @ManyToOne(() => Ticket)
  @JoinColumn({ name: 'ticketId' })
  ticket: Ticket;

  @Column('text')
  suggestion: string;

  @Column({
    type: 'enum',
    enum: AIResponseStatus,
    default: AIResponseStatus.DRAFT,
  })
  status: AIResponseStatus;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  confidence: number;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ nullable: true })
  approvedAt: Date | null;
}
