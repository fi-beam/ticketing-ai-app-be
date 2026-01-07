import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsString, IsOptional, MaxLength } from 'class-validator';

export class SuggestResponseDto {
  @ApiProperty()
  @IsUUID()
  ticketId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  context?: string;
}
