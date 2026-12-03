import { useEffect, useRef } from 'react';
import { AlertCircle } from 'lucide-react';
import type { AssistantMessage } from '../../domain/entities/assistant.entities';
import type { FeedbackRating } from '../../domain/enums/assistant.enums';
import { ChatMessageBubble } from './ChatMessageBubble';
import { ChatStarterPrompts } from './ChatStarterPrompts';

export interface ChatMessageListProps {
  messages: AssistantMessage[];
  suggestions: string[];
  error?: string | null;
  onSelectPrompt: (prompt: string) => void;
  onFeedback?: (messageId: string, rating: FeedbackRating) => void;
  onNavigate?: () => void;
}

export function ChatMessageList({
  messages,
  suggestions,
  error,
  onSelectPrompt,
  onFeedback,
  onNavigate,
}: ChatMessageListProps) {
  const endRef = useRef<HTMLDivElement | null>(null);
  const lastMessageContent = messages[messages.length - 1]?.content;

  useEffect(() => {
    if (typeof endRef.current?.scrollIntoView === 'function') {
      endRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length, lastMessageContent, error]);

  return (
    <div
      className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-slate-50/60 dark:bg-slate-950/60"
      aria-live="polite"
    >
      {messages.length === 0 ? (
        <ChatStarterPrompts
          suggestions={suggestions}
          onSelect={onSelectPrompt}
        />
      ) : (
        messages.map((msg) => (
          <ChatMessageBubble
            key={msg.id}
            message={msg}
            onFeedback={onFeedback}
            onNavigate={onNavigate}
          />
        ))
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200/80 bg-rose-50/90 px-3.5 py-2.5 text-xs leading-relaxed text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}
