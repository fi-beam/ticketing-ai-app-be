import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { TicketsService } from './tickets.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { AssignTicketDto } from './dto/assign-ticket.dto';
import { QueryTicketsDto } from './dto/query-tickets.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('tickets')
@Controller('tickets')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  @ApiOperation({ summary: 'Create new ticket' })
  @ApiResponse({ status: 201, description: 'Ticket created successfully' })
  async create(
    @Body() createTicketDto: CreateTicketDto,
    @CurrentUser() user: User,
  ) {
    return this.ticketsService.create(createTicketDto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List tickets (filtered by role)' })
  @ApiResponse({ status: 200, description: 'Returns paginated list of tickets' })
  async findAll(
    @Query() queryDto: QueryTicketsDto,
    @CurrentUser() user: User,
  ) {
    return this.ticketsService.findAll(queryDto, user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single ticket details' })
  @ApiResponse({ status: 200, description: 'Returns ticket details' })
  @ApiResponse({ status: 404, description: 'Ticket not found' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: User,
  ) {
    return this.ticketsService.findOne(id, user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update ticket (status, priority)' })
  @ApiResponse({ status: 200, description: 'Ticket updated successfully' })
  async update(
    @Param('id') id: string,
    @Body() updateTicketDto: UpdateTicketDto,
    @CurrentUser() user: User,
  ) {
    return this.ticketsService.update(id, updateTicketDto, user);
  }

  @Patch(':id/assign')
  @ApiOperation({ summary: 'Assign ticket to agent' })
  @ApiResponse({ status: 200, description: 'Ticket assigned successfully' })
  async assign(
    @Param('id') id: string,
    @Body() assignTicketDto: AssignTicketDto,
    @CurrentUser() user: User,
  ) {
    return this.ticketsService.assign(id, assignTicketDto, user);
  }
}
