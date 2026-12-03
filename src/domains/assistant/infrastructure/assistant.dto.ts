import type {
  AssistantActionCard,
  AssistantMetricsSummary,
  AssistantToolTrace,
  CitationSource,
  KnowledgeDocumentSummary,
  KnowledgeIndexStats,
} from '../domain/entities/assistant.entities';
import type {
  AssistantMode,
  FeedbackRating,
} from '../domain/enums/assistant.enums';
import type { PaginationMeta } from '@/core/api/types';

export interface ChatRequestDto {
  message: string;
  sessionId?: string;
  visitorToken?: string;
  routeContext?: string;
}

export interface ChatResponseDto {
  sessionId: string;
  visitorToken: string;
  messageId: string;
  mode: AssistantMode | string;
  answer: string;
  citations: CitationSource[];
  toolCalls: AssistantToolTrace[];
  actionCard: AssistantActionCard | null;
  model: string;
  latencyMs: number;
  cached?: boolean;
}

export type AssistantSseEvent =
  | {
      type: 'meta';
      sessionId: string;
      visitorToken: string;
      mode: AssistantMode | string;
    }
  | { type: 'status'; label: string }
  | { type: 'token'; delta: string }
  | {
      type: 'citations';
      citations: CitationSource[];
      toolCalls: AssistantToolTrace[];
    }
  | { type: 'action'; actionCard: AssistantActionCard }
  | {
      type: 'done';
      messageId: string;
      model: string;
      latencyMs: number;
    }
  | { type: 'error'; message: string };

export interface SessionDetailResponseDto {
  session: {
    id: string;
    mode: string;
    title?: string;
    routeContext?: string;
    lastActiveAt: string;
    createdAt?: string;
  };
  messages: Array<{
    id: string;
    sessionId: string;
    role: string;
    content: string;
    citations?: CitationSource[];
    toolCalls?: AssistantToolTrace[];
    actionCard?: AssistantActionCard | null;
    model?: string;
    latencyMs?: number;
    createdAt: string;
  }>;
}

export interface SuggestionsResponseDto {
  mode: AssistantMode | string;
  suggestions: string[];
}

export interface SubmitFeedbackDto {
  sessionId: string;
  messageId: string;
  rating: FeedbackRating;
  comment?: string;
  visitorToken?: string;
}

export interface AssistantLeadActionDto {
  name: string;
  email: string;
  company?: string;
  phone?: string;
  message?: string;
  serviceInterest?: string[];
  budget?: number;
  timeline?: string;
}

export interface AssistantConsultationActionDto {
  name: string;
  email: string;
  company?: string;
  phone?: string;
  projectDescription: string;
  serviceInterest?: string[];
  type?: 'consultation' | 'training';
  trainingTopic?: string;
  preferredDate?: string;
  preferredTime?: string;
  timezone?: string;
}

export interface FilterKnowledgeDocsDto {
  sourceType?: string;
  visibility?: string;
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedKnowledgeDocsResponseDto {
  data: KnowledgeDocumentSummary[];
  meta?: {
    stats?: KnowledgeIndexStats;
    pagination?: PaginationMeta;
  };
}

export interface ReindexRequestDto {
  sourceTypes?: string[];
  force?: boolean;
  async?: boolean;
}

export type AssistantMetricsDto = AssistantMetricsSummary;
