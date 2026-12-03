import type {
  AssistantActionType,
  AssistantMode,
  FeedbackRating,
  MessageRole,
} from '../enums/assistant.enums';

export interface CitationSource {
  index: number;
  title: string;
  sourceType: string;
  sourceId: string;
  slug?: string;
  routePath: string;
  excerpt: string;
  score: number;
}

export interface AssistantToolTrace {
  name: string;
  status: 'ok' | 'denied' | 'error';
  summary: string;
}

export interface AssistantActionCard {
  type: AssistantActionType;
  title: string;
  description: string;
  ctaLabel: string;
  routePath?: string;
  payload?: Record<string, unknown>;
}

export interface AssistantMessage {
  id: string;
  sessionId?: string;
  role: MessageRole | string;
  content: string;
  citations: CitationSource[];
  toolCalls: AssistantToolTrace[];
  actionCard: AssistantActionCard | null;
  model?: string;
  latencyMs?: number;
  feedback?: FeedbackRating;
  isStreaming?: boolean;
  createdAt: string;
}

export interface AssistantSession {
  id: string;
  mode: AssistantMode | string;
  title?: string;
  routeContext?: string;
  lastActiveAt: string;
  createdAt?: string;
}

export interface KnowledgeDocumentSummary {
  id: string;
  sourceType: string;
  sourceId: string;
  slug?: string;
  title: string;
  routePath: string;
  visibility: string;
  requiredPermission?: string;
  chunkCount: number;
  status: string;
  lastIndexedAt?: string;
  updatedAt?: string;
}

export interface KnowledgeIndexStats {
  totalDocuments: number;
  totalChunks: number;
  bySourceType: Record<string, number>;
  lastIndexedAt: string | null;
}

export interface AssistantMetricsSummary {
  index: KnowledgeIndexStats;
  usage: {
    totalSessions: number;
    totalMessages: number;
    assistantReplies: number;
    avgLatencyMs: number;
    thumbsUp: number;
    thumbsDown: number;
  };
}
