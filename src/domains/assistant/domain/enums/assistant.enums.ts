export const AssistantMode = {
  PUBLIC: 'public',
  STAFF: 'staff',
} as const;
export type AssistantMode = (typeof AssistantMode)[keyof typeof AssistantMode];

export const MessageRole = {
  USER: 'user',
  ASSISTANT: 'assistant',
  SYSTEM: 'system',
} as const;
export type MessageRole = (typeof MessageRole)[keyof typeof MessageRole];

export const StreamStatus = {
  IDLE: 'idle',
  CONNECTING: 'connecting',
  STREAMING: 'streaming',
  ERROR: 'error',
} as const;
export type StreamStatus = (typeof StreamStatus)[keyof typeof StreamStatus];

export const FeedbackRating = {
  UP: 'up',
  DOWN: 'down',
} as const;
export type FeedbackRating =
  (typeof FeedbackRating)[keyof typeof FeedbackRating];

export type AssistantActionType =
  | 'submit_lead'
  | 'book_consultation'
  | 'navigate';
