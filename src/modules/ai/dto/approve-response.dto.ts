import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { AIResponseStatus } from '../entities/ai-response.entity';

export class ApproveResponseDto {
  @ApiProperty({ enum: AIResponseStatus })
  @IsEnum(AIResponseStatus)
  status: AIResponseStatus;
}
