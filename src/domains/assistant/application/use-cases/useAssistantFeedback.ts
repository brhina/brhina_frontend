import { useMutation } from '@tanstack/react-query';
import type { FeedbackRating } from '../../domain/enums/assistant.enums';
import { assistantApi } from '../../infrastructure/assistant.api';
import { useAssistantStore } from '../assistant.store';

export function useAssistantFeedback() {
  const { sessionId, visitorToken, setFeedbackOnMessage } = useAssistantStore();

  return useMutation({
    mutationFn: async (params: {
      messageId: string;
      rating: FeedbackRating;
      comment?: string;
    }) => {
      if (!sessionId) {
        throw new Error('No active assistant session');
      }
      setFeedbackOnMessage(params.messageId, params.rating);
      return assistantApi.submitFeedback({
        sessionId,
        messageId: params.messageId,
        rating: params.rating,
        comment: params.comment,
        visitorToken: visitorToken ?? undefined,
      });
    },
  });
}
