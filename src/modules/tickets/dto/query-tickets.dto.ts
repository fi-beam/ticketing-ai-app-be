import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsIn } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { TicketStatus, TicketPriority } from '../entities/ticket.entity';

export class QueryTicketsDto extends PaginationDto {
  @ApiProperty({ enum: TicketStatus, required: false })
  @IsOptional()
  @IsEnum(TicketStatus)
  status?: TicketStatus;

  @ApiProperty({ enum: TicketPriority, required: false })
  @IsOptional()
  @IsEnum(TicketPriority)
  priority?: TicketPriority;

  @ApiProperty({ required: false, enum: ['createdAt', 'updatedAt', 'priority', 'status'] })
  @IsOptional()
  @IsIn(['createdAt', 'updatedAt', 'priority', 'status'])
  sortBy?: string;

  @ApiProperty({ required: false, enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc';
}
