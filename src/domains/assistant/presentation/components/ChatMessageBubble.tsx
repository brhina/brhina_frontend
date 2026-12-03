import { useState } from 'react';
import { Check, Copy, ThumbsDown, ThumbsUp } from 'lucide-react';
import type { AssistantMessage } from '../../domain/entities/assistant.entities';
import {
  FeedbackRating,
  MessageRole,
} from '../../domain/enums/assistant.enums';
import { SafeMarkdownRenderer } from './SafeMarkdownRenderer';
import { CitationChipList } from './CitationChipList';
import { AssistantActionCard } from './AssistantActionCard';
import { cn } from '@/shared/utils/cn';

export interface ChatMessageBubbleProps {
  message: AssistantMessage;
  onFeedback?: (messageId: string, rating: FeedbackRating) => void;
  onNavigate?: () => void;
}

export function ChatMessageBubble({
  message,
  onFeedback,
  onNavigate,
}: ChatMessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === MessageRole.USER;

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(message.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // Ignore clipboard failures
    }
  };

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[82%] rounded-2xl rounded-br-md bg-brand-600 px-4 py-2.5 text-[13.5px] leading-relaxed text-white shadow-xs">
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex items-start gap-2.5">
      <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-800">
        <img
          src="/veyroo.png"
          alt="Veyroo"
          className="h-3.5 w-3.5 object-contain"
          width={14}
          height={14}
        />
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="rounded-2xl rounded-tl-md border border-slate-200/80 bg-white px-4 py-3 shadow-2xs dark:border-slate-800 dark:bg-slate-900/95">
          {message.content ? (
            <SafeMarkdownRenderer
              content={message.content}
              onNavigate={onNavigate}
            />
          ) : (
            <div className="flex items-center gap-1.5 py-1.5">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500" />
            </div>
          )}

          {message.isStreaming && message.content && (
            <span
              className="ml-1 inline-block h-3.5 w-1.5 animate-pulse bg-brand-500 align-middle"
              aria-hidden="true"
            />
          )}

          <CitationChipList
            citations={message.citations}
            onNavigate={onNavigate}
          />

          {message.actionCard && (
            <AssistantActionCard
              actionCard={message.actionCard}
              onNavigate={onNavigate}
            />
          )}
        </div>

        {!message.isStreaming && message.content && (
          <div className="flex items-center gap-1 px-1 opacity-75 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
              aria-label="Copy response"
              title="Copy"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>

            {onFeedback && (
              <>
                <button
                  type="button"
                  onClick={() => onFeedback(message.id, FeedbackRating.UP)}
                  className={cn(
                    'rounded-md p-1 transition-colors cursor-pointer',
                    message.feedback === FeedbackRating.UP
                      ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                      : 'text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200',
                  )}
                  aria-label="Mark response helpful"
                  title="Helpful"
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onFeedback(message.id, FeedbackRating.DOWN)}
                  className={cn(
                    'rounded-md p-1 transition-colors cursor-pointer',
                    message.feedback === FeedbackRating.DOWN
                      ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                      : 'text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200',
                  )}
                  aria-label="Mark response not helpful"
                  title="Not helpful"
                >
                  <ThumbsDown className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
