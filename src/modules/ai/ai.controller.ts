import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AiService } from './ai.service';
import { SuggestResponseDto } from './dto/suggest-response.dto';
import { ApproveResponseDto } from './dto/approve-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles, UserRole } from '../../common/decorators/roles.decorator';

@ApiTags('ai')
@Controller('ai')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('suggest-response')
  @Roles(UserRole.AGENT, UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate AI response for ticket (agents/admins only)' })
  @ApiResponse({
    status: 200,
    description: 'AI response generated successfully',
    schema: {
      properties: {
        suggestion: { type: 'string' },
        confidence: { type: 'number' },
        generatedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Ticket not found' })
  @ApiResponse({ status: 503, description: 'AI service unavailable' })
  async suggestResponse(@Body() suggestDto: SuggestResponseDto) {
    return this.aiService.suggestResponse(suggestDto);
  }

  @Get('responses/:ticketId')
  @Roles(UserRole.AGENT, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get AI response history for ticket (agents/admins only)' })
  @ApiResponse({ status: 200, description: 'Returns list of AI responses' })
  @ApiResponse({ status: 404, description: 'Ticket not found' })
  async getResponses(@Param('ticketId') ticketId: string) {
    return this.aiService.getResponses(ticketId);
  }

  @Patch('responses/:id/approve')
  @Roles(UserRole.AGENT, UserRole.ADMIN)
  @ApiOperation({ summary: 'Mark AI response as approved/rejected (agents/admins only)' })
  @ApiResponse({ status: 200, description: 'Response status updated successfully' })
  @ApiResponse({ status: 404, description: 'AI response not found' })
  async approveResponse(
    @Param('id') id: string,
    @Body() approveDto: ApproveResponseDto,
  ) {
    return this.aiService.approveResponse(id, approveDto);
  }
}
