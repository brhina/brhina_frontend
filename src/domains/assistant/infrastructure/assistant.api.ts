import { apiClient } from '@/core/api/client';
import { API_ENDPOINTS } from '@/core/api/endpoints';
import type { ApiResponse } from '@/core/api/types';
import { authStore } from '@/core/auth/auth.store';
import { env } from '@/core/config/env';
import type {
  AssistantConsultationActionDto,
  AssistantLeadActionDto,
  AssistantMetricsDto,
  AssistantSseEvent,
  ChatRequestDto,
  ChatResponseDto,
  FilterKnowledgeDocsDto,
  PaginatedKnowledgeDocsResponseDto,
  ReindexRequestDto,
  SessionDetailResponseDto,
  SubmitFeedbackDto,
  SuggestionsResponseDto,
} from './assistant.dto';
import type { AssistantSession } from '../domain/entities/assistant.entities';
import type { PaginationMeta } from '@/core/api/types';

function unwrap<T>(res: ApiResponse<T> | T): T {
  if (
    res &&
    typeof res === 'object' &&
    'data' in res &&
    (res as ApiResponse<T>).data !== undefined
  ) {
    return (res as ApiResponse<T>).data;
  }
  return res as T;
}

async function openAuthenticatedStream(
  url: string,
  payload: ChatRequestDto,
  signal?: AbortSignal,
  allowRetry = true,
): Promise<Response> {
  const token = authStore.getState().accessToken;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (payload.visitorToken) {
    headers['X-Assistant-Session'] = payload.visitorToken;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    signal,
  });

  if (response.status === 401 && allowRetry) {
    const refreshed = await authStore.getState().refresh();
    if (refreshed) {
      return openAuthenticatedStream(url, payload, signal, false);
    }
  }

  return response;
}

export const assistantApi = {
  async chat(dto: ChatRequestDto): Promise<ChatResponseDto> {
    const res = await apiClient
      .post(API_ENDPOINTS.assistant.chat, { json: dto })
      .json<ApiResponse<ChatResponseDto> | ChatResponseDto>();
    return unwrap(res);
  },

  async *streamChat(
    dto: ChatRequestDto,
    signal?: AbortSignal,
  ): AsyncIterable<AssistantSseEvent> {
    const url = `${env.API_BASE_URL}/${API_ENDPOINTS.assistant.stream}`;
    const response = await openAuthenticatedStream(url, dto, signal);

    if (!response.ok || !response.body) {
      let message = `Request failed with status ${response.status}`;
      try {
        const body = (await response.json()) as {
          message?: string;
          error?: { message?: string };
        };
        message = body?.error?.message || body?.message || message;
      } catch {
        // Non-JSON error body
      }
      const err = new Error(message) as Error & { status?: number };
      err.status = response.status;
      throw err;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const rawEvents = buffer.split(/\r?\n\r?\n/);
        buffer = rawEvents.pop() ?? '';

        for (const block of rawEvents) {
          const dataLines = block
            .split(/\r?\n/)
            .filter((l) => l.startsWith('data:'))
            .map((l) => l.slice(5).trim());

          if (dataLines.length === 0) continue;
          const jsonStr = dataLines.join('\n');
          try {
            yield JSON.parse(jsonStr) as AssistantSseEvent;
          } catch {
            // Skip malformed SSE frame
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  },

  async getSuggestions(route: string): Promise<SuggestionsResponseDto> {
    const res = await apiClient
      .get(API_ENDPOINTS.assistant.suggestions, {
        searchParams: { route },
      })
      .json<ApiResponse<SuggestionsResponseDto> | SuggestionsResponseDto>();
    return unwrap(res);
  },

  async getSession(
    sessionId: string,
    visitorToken?: string,
  ): Promise<SessionDetailResponseDto> {
    const res = await apiClient
      .get(API_ENDPOINTS.assistant.session(sessionId), {
        searchParams: visitorToken ? { visitorToken } : undefined,
      })
      .json<ApiResponse<SessionDetailResponseDto> | SessionDetailResponseDto>();
    return unwrap(res);
  },

  async submitFeedback(dto: SubmitFeedbackDto): Promise<{ id: string; rating: string }> {
    const res = await apiClient
      .post(API_ENDPOINTS.assistant.feedback, { json: dto })
      .json<ApiResponse<{ id: string; rating: string }> | { id: string; rating: string }>();
    return unwrap(res);
  },

  async submitLeadAction(dto: AssistantLeadActionDto): Promise<{
    leadId: string;
    status: string;
    qualificationScore: number;
    message: string;
  }> {
    const res = await apiClient
      .post(API_ENDPOINTS.assistant.submitLead, { json: dto })
      .json<
        | ApiResponse<{
            leadId: string;
            status: string;
            qualificationScore: number;
            message: string;
          }>
        | {
            leadId: string;
            status: string;
            qualificationScore: number;
            message: string;
          }
      >();
    return unwrap(res);
  },

  async bookConsultationAction(dto: AssistantConsultationActionDto): Promise<{
    consultation: Record<string, unknown>;
    message: string;
  }> {
    const res = await apiClient
      .post(API_ENDPOINTS.assistant.bookConsultation, { json: dto })
      .json<
        | ApiResponse<{
            consultation: Record<string, unknown>;
            message: string;
          }>
        | {
            consultation: Record<string, unknown>;
            message: string;
          }
      >();
    return unwrap(res);
  },

  async listAdminDocuments(
    filter: FilterKnowledgeDocsDto = {},
  ): Promise<PaginatedKnowledgeDocsResponseDto> {
    const searchParams = new URLSearchParams();
    if (filter.sourceType) searchParams.set('sourceType', filter.sourceType);
    if (filter.visibility) searchParams.set('visibility', filter.visibility);
    if (filter.status) searchParams.set('status', filter.status);
    if (filter.search) searchParams.set('search', filter.search);
    if (filter.page) searchParams.set('page', String(filter.page));
    if (filter.limit) searchParams.set('limit', String(filter.limit));

    return apiClient
      .get(API_ENDPOINTS.assistant.adminDocuments, { searchParams })
      .json<PaginatedKnowledgeDocsResponseDto>();
  },

  async getAdminMetrics(): Promise<AssistantMetricsDto> {
    const res = await apiClient
      .get(API_ENDPOINTS.assistant.adminMetrics)
      .json<ApiResponse<AssistantMetricsDto> | AssistantMetricsDto>();
    return unwrap(res);
  },

  async listAdminSessions(
    page = 1,
    limit = 20,
  ): Promise<{ data: AssistantSession[]; meta?: { pagination?: PaginationMeta } }> {
    return apiClient
      .get(API_ENDPOINTS.assistant.adminSessions, {
        searchParams: { page: String(page), limit: String(limit) },
      })
      .json<{ data: AssistantSession[]; meta?: { pagination?: PaginationMeta } }>();
  },

  async reindexKnowledge(dto: ReindexRequestDto = {}): Promise<{
    queued: boolean;
    jobId?: string;
    result?: {
      processed: number;
      indexed: number;
      skipped: number;
      removed: number;
      failed: number;
    };
  }> {
    const res = await apiClient
      .post(API_ENDPOINTS.assistant.adminReindex, { json: dto })
      .json<ApiResponse<any> | any>();
    return unwrap(res);
  },
};
