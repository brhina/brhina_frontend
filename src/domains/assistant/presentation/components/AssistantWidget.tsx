import { useContext, useEffect } from 'react';
import { QueryClientContext } from '@tanstack/react-query';
import { MessageSquare } from 'lucide-react';
import { useIsElevated } from '@/core/auth/useIsElevated';
import { useUIStore } from '@/core/stores/ui.store';
import { useAssistantStore } from '../../application/assistant.store';
import { AssistantPanel } from './AssistantPanel';
import { cn } from '@/shared/utils/cn';

export interface AssistantWidgetProps {
  /** Renders full widget, inline top-right launcher pill only, or keyboard shortcut + dialog only. */
  mode?: 'full' | 'launcher' | 'dialog';
}

function AssistantLauncherButton({
  inline = false,
  hasRightSidebar,
  onClick,
}: {
  inline?: boolean;
  hasRightSidebar: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open Veyroo AI"
      title="Ask Veyroo (Ctrl/Cmd + K)"
      className={cn(
        'pointer-events-auto flex h-9 items-center gap-2 rounded-full border border-slate-200/90 bg-white/95 px-3.5 text-xs font-semibold text-slate-900 shadow-lg shadow-slate-900/10 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-slate-700/90 dark:bg-slate-900/95 dark:text-white dark:shadow-black/40 cursor-pointer',
        !inline && [
          'fixed top-20 z-30 right-4',
          hasRightSidebar ? 'lg:right-72' : 'lg:right-6',
        ],
      )}
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500/10">
        <img
          src="/veyroo.png"
          alt="Veyroo AI"
          className="h-4 w-4 object-contain"
          width={16}
          height={16}
        />
      </span>
      <span className="hidden sm:inline">Ask Veyroo</span>
      <MessageSquare className="h-3.5 w-3.5 text-brand-500 sm:hidden" />
    </button>
  );
}

function AssistantWidgetConnected({
  mode = 'full',
}: {
  mode?: 'full' | 'launcher' | 'dialog';
}) {
  const isElevated = useIsElevated();
  const { adminBarMinimized } = useUIStore();
  const { isOpen, isExpanded, open, close, toggle, toggleExpanded } =
    useAssistantStore();

  const hasRightSidebar = isElevated && !adminBarMinimized;

  useEffect(() => {
    if (mode === 'launcher') {
      return;
    }

    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        const target = e.target as HTMLElement | null;
        const isEditable =
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.isContentEditable);
        if (!isEditable) {
          e.preventDefault();
          toggle();
        }
      } else if (e.key === 'Escape' && isOpen) {
        close();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, isOpen, toggle, close]);

  if (!isOpen) {
    if (mode === 'dialog') {
      return null;
    }

    return (
      <AssistantLauncherButton
        inline={mode === 'launcher'}
        hasRightSidebar={hasRightSidebar}
        onClick={open}
      />
    );
  }

  if (mode === 'launcher') {
    return null;
  }

  return (
    <aside
      role="dialog"
      aria-label="Veyroo AI"
      className={cn(
        'fixed top-20 z-50 flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_20px_50px_-12px_rgba(15,23,42,0.22)] ring-1 ring-slate-900/5 transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.65)] dark:ring-white/10 right-3 sm:right-4',
        hasRightSidebar ? 'lg:right-72' : 'lg:right-6',
        isExpanded
          ? 'h-[min(680px,calc(100dvh-6rem))] w-[min(560px,calc(100vw-1.5rem))]'
          : 'h-[min(580px,calc(100dvh-6rem))] w-[min(410px,calc(100vw-1.5rem))]',
      )}
    >
      <AssistantPanel
        isExpanded={isExpanded}
        onToggleExpand={toggleExpanded}
        onClose={close}
        onNavigate={() => {
          if (typeof window !== 'undefined' && window.innerWidth < 640) {
            close();
          }
        }}
      />
    </aside>
  );
}

export function AssistantWidget({ mode = 'full' }: AssistantWidgetProps = {}) {
  const isElevated = useIsElevated();
  const { adminBarMinimized } = useUIStore();
  const queryClient = useContext(QueryClientContext);
  const hasRightSidebar = isElevated && !adminBarMinimized;

  if (!queryClient) {
    if (mode === 'dialog') {
      return null;
    }

    return (
      <AssistantLauncherButton
        inline={mode === 'launcher'}
        hasRightSidebar={hasRightSidebar}
        onClick={() => {}}
      />
    );
  }

  return <AssistantWidgetConnected mode={mode} />;
}

export default AssistantWidget;
