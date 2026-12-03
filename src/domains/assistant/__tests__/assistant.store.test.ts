import { beforeEach, describe, expect, it } from 'vitest';
import { useAssistantStore } from '../application/assistant.store';
import {
  AssistantMode,
  FeedbackRating,
  MessageRole,
  StreamStatus,
} from '../domain/enums/assistant.enums';

describe('useAssistantStore', () => {
  beforeEach(() => {
    useAssistantStore.getState().startNewSession();
    useAssistantStore.setState({
      isOpen: false,
      isExpanded: false,
      draft: '',
      visitorToken: null,
      mode: AssistantMode.PUBLIC,
    });
  });

  it('toggles widget open/close/expanded states cleanly', () => {
    expect(useAssistantStore.getState().isOpen).toBe(false);
    useAssistantStore.getState().open();
    expect(useAssistantStore.getState().isOpen).toBe(true);
    useAssistantStore.getState().toggleExpanded();
    expect(useAssistantStore.getState().isExpanded).toBe(true);
    useAssistantStore.getState().close();
    expect(useAssistantStore.getState().isOpen).toBe(false);
  });

  it('manages streaming message lifecycle and feedback ratings', () => {
    const store = useAssistantStore.getState();
    store.appendUserMessage('What AI services do you offer?');
    const pendingId = store.startAssistantPlaceholder();

    expect(useAssistantStore.getState().streamStatus).toBe(
      StreamStatus.CONNECTING,
    );

    store.appendAssistantDelta(pendingId, 'Veyroo offers ');
    store.appendAssistantDelta(pendingId, 'RAG engineering [1].');
    expect(useAssistantStore.getState().streamStatus).toBe(
      StreamStatus.STREAMING,
    );

    store.finalizeAssistantMessage(pendingId, {
      messageId: 'msg-final-1',
      model: 'gemini-2.5-flash',
      latencyMs: 145,
    });

    const msgs = useAssistantStore.getState().messages;
    expect(msgs).toHaveLength(2);
    expect(msgs[0].role).toBe(MessageRole.USER);
    expect(msgs[1].id).toBe('msg-final-1');
    expect(msgs[1].content).toBe('Veyroo offers RAG engineering [1].');
    expect(msgs[1].isStreaming).toBe(false);

    store.setFeedbackOnMessage('msg-final-1', FeedbackRating.UP);
    expect(useAssistantStore.getState().messages[1].feedback).toBe(
      FeedbackRating.UP,
    );
  });

  it('removes empty assistant placeholders on error without inserting any static fallback reply', () => {
    const store = useAssistantStore.getState();
    store.appendUserMessage('Tell me about Veyroo');
    const pendingId = store.startAssistantPlaceholder();

    store.markAssistantError(
      pendingId,
      'AI model provider is currently unavailable.',
    );

    const state = useAssistantStore.getState();
    expect(state.streamStatus).toBe(StreamStatus.ERROR);
    expect(state.error).toBe('AI model provider is currently unavailable.');
    expect(state.messages).toHaveLength(1);
    expect(state.messages[0].role).toBe(MessageRole.USER);
  });
});
