import { ArrowRight } from 'lucide-react';

export interface ChatStarterPromptsProps {
  suggestions: string[];
  onSelect: (prompt: string) => void;
}

export function ChatStarterPrompts({
  suggestions,
  onSelect,
}: ChatStarterPromptsProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-6 px-2 space-y-6">
      <div className="flex flex-col items-center space-y-2.5 max-w-xs">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500/10 ring-1 ring-brand-500/20">
          <img
            src="/veyroo.png"
            alt="Veyroo AI"
            className="h-6 w-6 object-contain"
            width={24}
            height={24}
          />
        </div>
        <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
          How can I help you?
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Ask about Veyroo services, projects, careers, or bookings.
        </p>
      </div>

      <div className="w-full space-y-2 text-left">
        {suggestions.slice(0, 4).map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onSelect(prompt)}
            className="group flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-left text-[13px] font-medium text-slate-700 shadow-2xs transition-all hover:border-brand-400 hover:bg-brand-50/40 hover:text-brand-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-brand-500/50 dark:hover:bg-brand-950/30 dark:hover:text-brand-300 cursor-pointer"
          >
            <span className="leading-snug">{prompt}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-300 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all dark:text-slate-600" />
          </button>
        ))}
      </div>
    </div>
  );
}
