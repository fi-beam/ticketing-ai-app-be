import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket, TicketStatus } from './entities/ticket.entity';
import { User } from '../users/entities/user.entity';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { AssignTicketDto } from './dto/assign-ticket.dto';
import { QueryTicketsDto } from './dto/query-tickets.dto';
import { UserRole } from '../../common/decorators/roles.decorator';
import { IPaginatedResponse } from './interfaces/ticket.interface';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createTicketDto: CreateTicketDto, userId: string): Promise<Ticket> {
    const ticket = this.ticketRepository.create({
      ...createTicketDto,
      userId,
    });

    return await this.ticketRepository.save(ticket);
  }

  async findAll(queryDto: QueryTicketsDto, user: User): Promise<IPaginatedResponse<Ticket>> {
    const {
      page = 1,
      limit = 10,
      status,
      priority,
      sortBy = 'createdAt',
      order = 'desc',
    } = queryDto;

    const skip = (page - 1) * limit;
    const queryBuilder = this.ticketRepository.createQueryBuilder('ticket');

    queryBuilder.leftJoinAndSelect('ticket.user', 'user');
    queryBuilder.leftJoinAndSelect('ticket.assignedAgent', 'assignedAgent');

    // Role-based filtering
    if (user.role === UserRole.USER) {
      queryBuilder.where('ticket.userId = :userId', { userId: user.id });
    }

    // Status filter
    if (status) {
      queryBuilder.andWhere('ticket.status = :status', { status });
    }

    // Priority filter
    if (priority) {
      queryBuilder.andWhere('ticket.priority = :priority', { priority });
    }

    // Sorting
    queryBuilder.orderBy(`ticket.${sortBy}`, order.toUpperCase() as 'ASC' | 'DESC');

    // Pagination
    queryBuilder.skip(skip).take(limit);

    const [tickets, total] = await queryBuilder.getManyAndCount();

    return {
      data: tickets,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, user: User): Promise<Ticket> {
    const ticket = await this.ticketRepository.findOne({
      where: { id },
      relations: ['user', 'assignedAgent'],
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    // Users can only view their own tickets
    if (user.role === UserRole.USER && ticket.userId !== user.id) {
      throw new ForbiddenException('Access denied');
    }

    return ticket;
  }

  async update(id: string, updateTicketDto: UpdateTicketDto, user: User): Promise<Ticket> {
    const ticket = await this.findOne(id, user);

    // Only agents and admins can update tickets
    if (user.role === UserRole.USER) {
      throw new ForbiddenException('Only agents and admins can update tickets');
    }

    if (updateTicketDto.status === TicketStatus.RESOLVED && !ticket.resolvedAt) {
      ticket.resolvedAt = new Date();
    } else if (updateTicketDto.status !== TicketStatus.RESOLVED && ticket.resolvedAt) {
      ticket.resolvedAt = null;
    }

    Object.assign(ticket, updateTicketDto);
    return await this.ticketRepository.save(ticket);
  }

  async assign(id: string, assignTicketDto: AssignTicketDto, user: User): Promise<Ticket> {
    const ticket = await this.findOne(id, user);

    // Only agents and admins can assign tickets
    if (user.role === UserRole.USER) {
      throw new ForbiddenException('Only agents and admins can assign tickets');
    }

    // If assignedAgentId is provided, verify the agent exists
    if (assignTicketDto.assignedAgentId) {
      const agent = await this.userRepository.findOne({
        where: { id: assignTicketDto.assignedAgentId },
      });

      if (!agent) {
        throw new NotFoundException('Agent not found');
      }

      if (agent.role !== UserRole.AGENT && agent.role !== UserRole.ADMIN) {
        throw new BadRequestException('User is not an agent');
      }

      ticket.assignedAgentId = assignTicketDto.assignedAgentId;
    } else {
      // Allow self-assignment for agents
      if (user.role === UserRole.AGENT || user.role === UserRole.ADMIN) {
        ticket.assignedAgentId = user.id;
      } else {
        ticket.assignedAgentId = null;
      }
    }

    // Update status to in_progress when assigned
    if (ticket.assignedAgentId && ticket.status === TicketStatus.OPEN) {
      ticket.status = TicketStatus.IN_PROGRESS;
    }

    return await this.ticketRepository.save(ticket);
  }
}
