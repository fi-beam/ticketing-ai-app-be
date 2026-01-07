import { AIResponseStatus } from '../entities/ai-response.entity';

export interface IAIResponse {
  id: string;
  ticketId: string;
  suggestion: string;
  status: AIResponseStatus;
  confidence: number;
  createdAt: Date;
  approvedAt: Date | null;
}

export interface IAISuggestion {
  suggestion: string;
  confidence: number;
  generatedAt: Date;
}
