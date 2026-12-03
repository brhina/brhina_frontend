import { useEffect, useRef, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowUp, Square } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

export interface ChatComposerProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  onStop?: () => void;
  isStreaming: boolean;
}

const MAX_LENGTH = 2000;

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  onStop,
  isStreaming,
}: ChatComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const canSend = value.trim().length > 0 && !isStreaming;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [value]);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (canSend) {
      onSubmit();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (canSend) {
        onSubmit();
      }
    }
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="shrink-0 border-t border-slate-100 bg-white p-3 dark:border-slate-800/80 dark:bg-slate-900"
    >
      <div className="flex items-end gap-2 rounded-2xl border border-slate-200/90 bg-slate-50/80 px-3 py-2 shadow-2xs focus-within:border-brand-500/70 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-500/15 dark:border-slate-700/80 dark:bg-slate-950/80 dark:focus-within:bg-slate-950 transition-all">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, MAX_LENGTH))}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Ask anything..."
          aria-label="Message Veyroo AI"
          className="max-h-32 min-h-[36px] flex-1 resize-none bg-transparent py-1.5 px-1 text-[13.5px] leading-5 text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
        />

        {isStreaming ? (
          <button
            type="button"
            onClick={onStop}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 transition-colors cursor-pointer"
            title="Stop"
            aria-label="Stop generating"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!canSend}
            className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all',
              canSend
                ? 'bg-brand-600 text-white shadow-xs hover:bg-brand-500 cursor-pointer'
                : 'bg-slate-200/80 text-slate-400 dark:bg-slate-800 dark:text-slate-600 cursor-not-allowed',
            )}
            title="Send"
            aria-label="Send message"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        )}
      </div>
    </form>
  );
}
