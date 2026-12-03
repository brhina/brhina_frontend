import type {
  AssistantMessage,
  AssistantSession,
} from '../domain/entities/assistant.entities';
import type { SessionDetailResponseDto } from './assistant.dto';

export const assistantMapper = {
  toSession(raw: SessionDetailResponseDto['session']): AssistantSession {
    return {
      id: raw.id,
      mode: raw.mode,
      title: raw.title,
      routeContext: raw.routeContext,
      lastActiveAt: raw.lastActiveAt,
      createdAt: raw.createdAt,
    };
  },

  toMessages(rawMessages: SessionDetailResponseDto['messages']): AssistantMessage[] {
    return (rawMessages ?? []).map((m) => ({
      id: m.id,
      sessionId: m.sessionId,
      role: m.role,
      content: m.content,
      citations: Array.isArray(m.citations) ? m.citations : [],
      toolCalls: Array.isArray(m.toolCalls) ? m.toolCalls : [],
      actionCard: m.actionCard ?? null,
      model: m.model,
      latencyMs: m.latencyMs,
      createdAt: m.createdAt,
    }));
  },
};
