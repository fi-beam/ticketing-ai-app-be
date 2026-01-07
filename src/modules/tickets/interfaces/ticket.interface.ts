import { TicketStatus, TicketPriority } from '../entities/ticket.entity';
import { IUserResponse } from '../../users/interfaces/user.interface';

export interface ITicket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  userId: string;
  assignedAgentId: string | null;
  resolvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITicketWithRelations extends ITicket {
  user: IUserResponse;
  assignedAgent: IUserResponse | null;
}

export interface IPaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IPaginatedResponse<T> {
  data: T[];
  meta: IPaginationMeta;
}
