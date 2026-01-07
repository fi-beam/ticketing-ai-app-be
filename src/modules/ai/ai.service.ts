import {
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import { AIResponse, AIResponseStatus } from './entities/ai-response.entity';
import { Ticket } from '../tickets/entities/ticket.entity';
import { SuggestResponseDto } from './dto/suggest-response.dto';
import { ApproveResponseDto } from './dto/approve-response.dto';
import { IAISuggestion } from './interfaces/ai-response.interface';

@Injectable()
export class AiService {
  private anthropic: Anthropic | undefined;
  private aiEnabled: boolean;

  constructor(
    @InjectRepository(AIResponse)
    private readonly aiResponseRepository: Repository<AIResponse>,
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
    private readonly configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('ANTHROPIC_API_KEY');
    this.aiEnabled = this.configService.get<string>('AI_ENABLED') === 'true';

    if (this.aiEnabled && apiKey && apiKey !== 'your-anthropic-api-key') {
      this.anthropic = new Anthropic({
        apiKey,
      });
    }
  }

  async suggestResponse(
    suggestDto: SuggestResponseDto,
  ): Promise<IAISuggestion> {
    if (!this.aiEnabled) {
      throw new ServiceUnavailableException('AI service is currently disabled');
    }

    if (!this.anthropic) {
      throw new ServiceUnavailableException('AI service is not configured properly');
    }

    const ticket = await this.ticketRepository.findOne({
      where: { id: suggestDto.ticketId },
      relations: ['user'],
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    // Get previous AI responses for context
    const previousResponses = await this.aiResponseRepository.find({
      where: { ticketId: suggestDto.ticketId },
      order: { createdAt: 'DESC' },
      take: 3,
    });

    const conversationHistory = previousResponses.length > 0
      ? previousResponses.map(r => `Previous suggestion: ${r.suggestion}`).join('\n')
      : '';

    // Build the prompt
    const systemPrompt = `You are a helpful customer support assistant. Your job is to suggest professional, empathetic, and actionable responses to customer support tickets.
Focus on:
- Understanding the customer's issue
- Providing clear, actionable solutions
- Being professional and empathetic
- Keeping responses concise but complete
- Asking clarifying questions if needed`;

    const userPrompt = `Please suggest a response for the following support ticket:

Title: ${ticket.title}
Description: ${ticket.description}
Customer: ${ticket.user.name}

${suggestDto.context ? `Additional Context: ${suggestDto.context}` : ''}
${conversationHistory ? `\n${conversationHistory}` : ''}

Provide a professional response that addresses the customer's concern.`;

    try {
      const response = await this.anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: userPrompt,
          },
        ],
        system: systemPrompt,
      });

      const suggestion = response.content[0].type === 'text'
        ? response.content[0].text
        : '';

      // Calculate a simple confidence score (this is a placeholder)
      const confidence = 0.85;

      // Save the AI response
      const aiResponse = this.aiResponseRepository.create({
        ticketId: suggestDto.ticketId,
        suggestion,
        confidence,
        status: AIResponseStatus.DRAFT,
      });

      await this.aiResponseRepository.save(aiResponse);

      return {
        suggestion,
        confidence,
        generatedAt: new Date(),
      };
    } catch (error) {
      console.error('AI API Error:', error);
      throw new ServiceUnavailableException(
        'Failed to generate AI response. Please try again later.',
      );
    }
  }

  async getResponses(ticketId: string): Promise<AIResponse[]> {
    const ticket = await this.ticketRepository.findOne({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    return await this.aiResponseRepository.find({
      where: { ticketId },
      order: { createdAt: 'DESC' },
    });
  }

  async approveResponse(id: string, approveDto: ApproveResponseDto): Promise<AIResponse> {
    const aiResponse = await this.aiResponseRepository.findOne({
      where: { id },
    });

    if (!aiResponse) {
      throw new NotFoundException('AI response not found');
    }

    aiResponse.status = approveDto.status;

    if (approveDto.status === AIResponseStatus.APPROVED) {
      aiResponse.approvedAt = new Date();
    }

    return await this.aiResponseRepository.save(aiResponse);
  }
}
