import { useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { analyticsTracker } from '@/core/analytics/tracker';
import { useIsElevated } from '@/core/auth/useIsElevated';
import { AssistantMode, StreamStatus } from '../../domain/enums/assistant.enums';
import { assistantApi } from '../../infrastructure/assistant.api';
import { assistantMapper } from '../../infrastructure/assistant.mapper';
import { useAssistantStore } from '../assistant.store';

export function useAssistantChat() {
  const location = useLocation();
  const isStaff = useIsElevated();
  const abortRef = useRef<AbortController | null>(null);

  const {
    sessionId,
    visitorToken,
    mode,
    messages,
    streamStatus,
    statusLabel,
    draft,
    error,
    hydratedSessionId,
    setDraft,
    setStreamStatus,
    setSessionMeta,
    startNewSession,
    appendUserMessage,
    startAssistantPlaceholder,
    appendAssistantDelta,
    attachAssistantCitations,
    attachAssistantAction,
    finalizeAssistantMessage,
    markAssistantError,
    hydrateMessages,
  } = useAssistantStore();

  const resolvedMode = isStaff ? AssistantMode.STAFF : mode;

  // Hydrate existing session history once when opening with a persisted sessionId
  useEffect(() => {
    if (!sessionId || hydratedSessionId === sessionId || messages.length > 0) {
      return;
    }

    let cancelled = false;
    assistantApi
      .getSession(sessionId, visitorToken ?? undefined)
      .then((res) => {
        if (!cancelled) {
          hydrateMessages(sessionId, assistantMapper.toMessages(res.messages));
        }
      })
      .catch(() => {
        if (!cancelled) {
          startNewSession();
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    sessionId,
    visitorToken,
    hydratedSessionId,
    messages.length,
    hydrateMessages,
    startNewSession,
  ]);

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreamStatus(StreamStatus.IDLE, null);
  }, [setStreamStatus]);

  const sendMessage = useCallback(
    async (rawText?: string) => {
      const text = (rawText ?? draft).trim();
      if (!text) return;
      if (
        streamStatus === StreamStatus.CONNECTING ||
        streamStatus === StreamStatus.STREAMING
      ) {
        return;
      }

      if (!rawText) {
        setDraft('');
      }

      appendUserMessage(text);
      const placeholderId = startAssistantPlaceholder();

      const controller = new AbortController();
      abortRef.current = controller;

      void analyticsTracker.track({
        eventType: 'cta_click',
        eventName: 'assistant_message_sent',
        path: location.pathname,
        properties: { mode: resolvedMode },
      });

      const requestDto = {
        message: text,
        sessionId: sessionId ?? undefined,
        visitorToken: visitorToken ?? undefined,
        routeContext: location.pathname,
      };

      try {
        let receivedDone = false;
        let receivedError = false;
        let receivedTokens = false;

        for await (const event of assistantApi.streamChat(
          requestDto,
          controller.signal,
        )) {
          if (event.type === 'meta') {
            setSessionMeta({
              sessionId: event.sessionId,
              visitorToken: event.visitorToken,
              mode:
                event.mode === AssistantMode.STAFF
                  ? AssistantMode.STAFF
                  : AssistantMode.PUBLIC,
            });
          } else if (event.type === 'status') {
            setStreamStatus(StreamStatus.STREAMING, event.label);
          } else if (event.type === 'citations') {
            attachAssistantCitations(
              placeholderId,
              event.citations,
              event.toolCalls,
            );
          } else if (event.type === 'token') {
            if (event.delta) {
              receivedTokens = true;
            }
            appendAssistantDelta(placeholderId, event.delta);
          } else if (event.type === 'action') {
            attachAssistantAction(placeholderId, event.actionCard);
          } else if (event.type === 'done') {
            receivedDone = true;
            finalizeAssistantMessage(placeholderId, {
              messageId: event.messageId,
              model: event.model,
              latencyMs: event.latencyMs,
            });
          } else if (event.type === 'error') {
            receivedError = true;
            markAssistantError(placeholderId, event.message);
          }
        }

        if (!receivedDone && !receivedError) {
          if (receivedTokens) {
            finalizeAssistantMessage(placeholderId, {
              messageId: placeholderId,
            });
          } else {
            markAssistantError(
              placeholderId,
              'AI model provider did not return a response.',
            );
          }
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') {
          finalizeAssistantMessage(placeholderId, {
            messageId: placeholderId,
          });
          return;
        }

        const httpStatus = (err as Error & { status?: number })?.status;
        if (httpStatus && httpStatus >= 400 && httpStatus < 600 && httpStatus !== 404 && httpStatus !== 405) {
          markAssistantError(
            placeholderId,
            (err as Error).message || 'AI model provider is currently unavailable.',
          );
          return;
        }

        // Graceful JSON fallback if streaming transport fails
        try {
          const fallback = await assistantApi.chat(requestDto);
          setSessionMeta({
            sessionId: fallback.sessionId,
            visitorToken: fallback.visitorToken,
            mode:
              fallback.mode === AssistantMode.STAFF
                ? AssistantMode.STAFF
                : AssistantMode.PUBLIC,
          });
          attachAssistantCitations(
            placeholderId,
            fallback.citations,
            fallback.toolCalls,
          );
          if (fallback.actionCard) {
            attachAssistantAction(placeholderId, fallback.actionCard);
          }
          finalizeAssistantMessage(placeholderId, {
            messageId: fallback.messageId,
            model: fallback.model,
            latencyMs: fallback.latencyMs,
            content: fallback.answer,
          });
        } catch (fallbackErr) {
          markAssistantError(
            placeholderId,
            (fallbackErr as Error)?.message ||
              'Unable to reach Veyroo AI Assistant.',
          );
        }
      } finally {
        abortRef.current = null;
      }
    },
    [
      draft,
      streamStatus,
      setDraft,
      appendUserMessage,
      startAssistantPlaceholder,
      location.pathname,
      resolvedMode,
      sessionId,
      visitorToken,
      setSessionMeta,
      setStreamStatus,
      attachAssistantCitations,
      appendAssistantDelta,
      attachAssistantAction,
      finalizeAssistantMessage,
      markAssistantError,
    ],
  );

  return {
    sessionId,
    mode: resolvedMode,
    messages,
    streamStatus,
    statusLabel,
    draft,
    error,
    isStreaming:
      streamStatus === StreamStatus.CONNECTING ||
      streamStatus === StreamStatus.STREAMING,
    setDraft,
    sendMessage,
    stopStreaming,
    resetConversation: startNewSession,
  };
}
