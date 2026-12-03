import { Maximize2, Minimize2, RotateCcw, X } from 'lucide-react';

export interface ChatHeaderProps {
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  onReset: () => void;
  onClose?: () => void;
}

export function ChatHeader({
  isExpanded = false,
  onToggleExpand,
  onReset,
  onClose,
}: ChatHeaderProps) {
  return (
    <div className="shrink-0 flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-4 py-3 dark:border-slate-800/80 dark:bg-slate-900">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 ring-1 ring-slate-200/80 dark:bg-slate-800 dark:ring-slate-700/80">
          <img
            src="/veyroo.png"
            alt="Veyroo AI"
            className="h-4.5 w-4.5 object-contain"
            width={18}
            height={18}
          />
        </div>
        <h2 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white truncate">
          Veyroo AI
        </h2>
      </div>

      <div className="flex items-center gap-0.5 shrink-0">
        <button
          type="button"
          onClick={onReset}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
          title="New chat"
          aria-label="Start new conversation"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        {onToggleExpand && (
          <button
            type="button"
            onClick={onToggleExpand}
            className="hidden sm:inline-flex rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
            title={isExpanded ? 'Compact size' : 'Expand size'}
            aria-label={isExpanded ? 'Compact panel' : 'Expand panel'}
          >
            {isExpanded ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
        )}

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
            title="Close"
            aria-label="Close assistant"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
