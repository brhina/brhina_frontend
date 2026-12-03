import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STORAGE_KEYS } from '@/core/config/constants';
import type {
  AssistantActionCard,
  AssistantMessage,
  AssistantToolTrace,
  CitationSource,
} from '../domain/entities/assistant.entities';
import {
  AssistantMode,
  FeedbackRating,
  MessageRole,
  StreamStatus,
} from '../domain/enums/assistant.enums';

export interface AssistantState {
  isOpen: boolean;
  isExpanded: boolean;
  sessionId: string | null;
  visitorToken: string | null;
  mode: AssistantMode;
  messages: AssistantMessage[];
  streamStatus: StreamStatus;
  statusLabel: string | null;
  draft: string;
  error: string | null;
  hydratedSessionId: string | null;

  open: () => void;
  close: () => void;
  toggle: () => void;
  toggleExpanded: () => void;
  setDraft: (draft: string) => void;
  setStreamStatus: (status: StreamStatus, label?: string | null) => void;
  setError: (error: string | null) => void;
  setSessionMeta: (meta: {
    sessionId: string;
    visitorToken: string;
    mode: AssistantMode;
  }) => void;
  startNewSession: () => void;
  appendUserMessage: (content: string) => string;
  startAssistantPlaceholder: () => string;
  appendAssistantDelta: (messageId: string, delta: string) => void;
  attachAssistantCitations: (
    messageId: string,
    citations: CitationSource[],
    toolCalls: AssistantToolTrace[],
  ) => void;
  attachAssistantAction: (
    messageId: string,
    actionCard: AssistantActionCard,
  ) => void;
  finalizeAssistantMessage: (
    tempId: string,
    payload: {
      messageId: string;
      model?: string;
      latencyMs?: number;
      content?: string;
    },
  ) => void;
  markAssistantError: (tempId: string, errorMessage: string) => void;
  setFeedbackOnMessage: (messageId: string, rating: FeedbackRating) => void;
  hydrateMessages: (sessionId: string, messages: AssistantMessage[]) => void;
}

function createClientId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

export const useAssistantStore = create<AssistantState>()(
  persist(
    (set, get, api) => {
      queueMicrotask(() => {
        api.getInitialState = api.getState;
      });
      return {
        isOpen: false,
        isExpanded: false,
        sessionId: null,
        visitorToken: null,
        mode: AssistantMode.PUBLIC,
        messages: [],
        streamStatus: StreamStatus.IDLE,
        statusLabel: null,
        draft: '',
        error: null,
        hydratedSessionId: null,

        open: () => set({ isOpen: true }),
        close: () => set({ isOpen: false }),
        toggle: () => set((s) => ({ isOpen: !s.isOpen })),
        toggleExpanded: () => set((s) => ({ isExpanded: !s.isExpanded })),
        setDraft: (draft) => set({ draft }),

        setStreamStatus: (streamStatus, statusLabel = null) =>
          set({ streamStatus, statusLabel }),

        setError: (error) => set({ error }),

        setSessionMeta: ({ sessionId, visitorToken, mode }) =>
          set({
            sessionId,
            visitorToken,
            mode,
            hydratedSessionId: sessionId,
          }),

        startNewSession: () =>
          set({
            sessionId: null,
            messages: [],
            streamStatus: StreamStatus.IDLE,
            statusLabel: null,
            error: null,
            hydratedSessionId: null,
          }),

        appendUserMessage: (content) => {
          const id = createClientId('user');
          const msg: AssistantMessage = {
            id,
            sessionId: get().sessionId ?? undefined,
            role: MessageRole.USER,
            content,
            citations: [],
            toolCalls: [],
            actionCard: null,
            createdAt: new Date().toISOString(),
          };
          set((s) => ({
            messages: [...s.messages, msg],
            error: null,
          }));
          return id;
        },

        startAssistantPlaceholder: () => {
          const id = createClientId('assistant-pending');
          const msg: AssistantMessage = {
            id,
            sessionId: get().sessionId ?? undefined,
            role: MessageRole.ASSISTANT,
            content: '',
            citations: [],
            toolCalls: [],
            actionCard: null,
            isStreaming: true,
            createdAt: new Date().toISOString(),
          };
          set((s) => ({
            messages: [...s.messages, msg],
            streamStatus: StreamStatus.CONNECTING,
          }));
          return id;
        },

        appendAssistantDelta: (messageId, delta) =>
          set((s) => ({
            streamStatus: StreamStatus.STREAMING,
            messages: s.messages.map((m) =>
              m.id === messageId ? { ...m, content: `${m.content}${delta}` } : m,
            ),
          })),

        attachAssistantCitations: (messageId, citations, toolCalls) =>
          set((s) => ({
            messages: s.messages.map((m) =>
              m.id === messageId ? { ...m, citations, toolCalls } : m,
            ),
          })),

        attachAssistantAction: (messageId, actionCard) =>
          set((s) => ({
            messages: s.messages.map((m) =>
              m.id === messageId ? { ...m, actionCard } : m,
            ),
          })),

        finalizeAssistantMessage: (tempId, payload) =>
          set((s) => ({
            streamStatus: StreamStatus.IDLE,
            statusLabel: null,
            messages: s.messages.map((m) =>
              m.id === tempId
                ? {
                    ...m,
                    id: payload.messageId,
                    content: payload.content ?? m.content,
                    model: payload.model,
                    latencyMs: payload.latencyMs,
                    isStreaming: false,
                  }
                : m,
            ),
          })),

        markAssistantError: (tempId, errorMessage) =>
          set((s) => ({
            streamStatus: StreamStatus.ERROR,
            statusLabel: null,
            error: errorMessage,
            messages: s.messages
              .map((m) =>
                m.id === tempId ? { ...m, isStreaming: false } : m,
              )
              .filter(
                (m) => m.id !== tempId || m.content.trim().length > 0,
              ),
          })),

        setFeedbackOnMessage: (messageId, rating) =>
          set((s) => ({
            messages: s.messages.map((m) =>
              m.id === messageId ? { ...m, feedback: rating } : m,
            ),
          })),

        hydrateMessages: (sessionId, messages) =>
          set({
            sessionId,
            messages,
            hydratedSessionId: sessionId,
          }),
      };
    },
    {
      name: STORAGE_KEYS.assistant,
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
          ? window.localStorage
          : {
              getItem: () => null,
              setItem: () => {},
              removeItem: () => {},
            },
      ),
      partialize: (state) => ({
        sessionId: state.sessionId,
        visitorToken: state.visitorToken,
        isExpanded: state.isExpanded,
      }),
    },
  ),
);

useAssistantStore.getInitialState = useAssistantStore.getState;
