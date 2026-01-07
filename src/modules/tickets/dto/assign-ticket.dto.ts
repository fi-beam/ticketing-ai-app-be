import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsOptional } from 'class-validator';

export class AssignTicketDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  assignedAgentId?: string | null;
}
