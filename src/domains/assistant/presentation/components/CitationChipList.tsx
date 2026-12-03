import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import type { CitationSource } from '../../domain/entities/assistant.entities';

export interface CitationChipListProps {
  citations: CitationSource[];
  onNavigate?: () => void;
}

export function CitationChipList({
  citations,
  onNavigate,
}: CitationChipListProps) {
  if (!citations || citations.length === 0) return null;

  return (
    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/70 flex flex-wrap gap-1.5">
      {citations.map((cit) => {
        const safeRoute = cit.routePath?.startsWith('/')
          ? cit.routePath
          : '/';

        return (
          <Link
            key={`${cit.sourceType}-${cit.sourceId}-${cit.index}`}
            to={safeRoute}
            onClick={onNavigate}
            title={cit.excerpt}
            className="group inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50/80 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-brand-400 hover:bg-brand-50/60 hover:text-brand-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:border-brand-500/50 dark:hover:text-brand-300"
          >
            <span className="text-[10px] font-semibold text-brand-600 dark:text-brand-400">
              [{cit.index}]
            </span>
            <span className="truncate max-w-[180px]">{cit.title}</span>
            <ArrowUpRight className="h-3 w-3 opacity-50 group-hover:opacity-100 shrink-0" />
          </Link>
        );
      })}
    </div>
  );
}
