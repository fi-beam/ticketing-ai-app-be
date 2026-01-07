import { ApiProperty } from '@nestjs/swagger';
import { AIResponseStatus } from '../entities/ai-response.entity';

export class AISuggestionResponseDto {
  @ApiProperty()
  suggestion: string;

  @ApiProperty()
  confidence: number;

  @ApiProperty()
  generatedAt: Date;
}

export class AIResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  ticketId: string;

  @ApiProperty()
  suggestion: string;

  @ApiProperty({ enum: AIResponseStatus })
  status: AIResponseStatus;

  @ApiProperty()
  confidence: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty({ nullable: true })
  approvedAt: Date | null;
}

export class AIResponseListDto {
  @ApiProperty({ type: [AIResponseDto] })
  data: AIResponseDto[];
}
