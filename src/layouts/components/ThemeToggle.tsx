import { useRef, useState, type ReactNode } from 'react';
import { Sun, Moon, Laptop, Check } from 'lucide-react';
import { useUIStore, type ThemeMode } from '@/core/stores/ui.store';
import { useClickOutside } from '@/shared/hooks/useClickOutside';
import { cn } from '@/shared/utils/cn';

export interface ThemeToggleProps {
  variant?: 'dropdown' | 'segmented';
  className?: string;
  align?: 'left' | 'right';
}

interface ThemeOption {
  value: ThemeMode;
  label: string;
  icon: ReactNode;
}

export function ThemeToggle({
  variant = 'dropdown',
  className = '',
  align = 'right',
}: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme } = useUIStore();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);

  const themeOptions: ThemeOption[] = [
    {
      value: 'light',
      label: 'Light',
      icon: <Sun className="h-4 w-4" />,
    },
    {
      value: 'dark',
      label: 'Dark',
      icon: <Moon className="h-4 w-4" />,
    },
    {
      value: 'system',
      label: 'System',
      icon: <Laptop className="h-4 w-4" />,
    },
  ];

  if (variant === 'segmented') {
    return (
      <div
        role="group"
        aria-label="Theme mode selector"
        className={cn(
          'inline-flex items-center rounded-[10px] bg-concrete-100 p-1 dark:bg-carbon-900 border border-concrete-200 dark:border-carbon-800',
          className,
        )}
      >
        {themeOptions.map((option) => {
          const isActive = theme === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setTheme(option.value)}
              aria-pressed={isActive}
              className={cn(
                'flex items-center gap-1.5 rounded-[7px] px-2.5 py-1.5 text-xs font-medium transition-all cursor-pointer',
                isActive
                  ? 'bg-white text-brand-700 shadow-xs dark:bg-carbon-800 dark:text-brand-400 font-semibold ring-1 ring-concrete-200 dark:ring-zinc-700'
                  : 'text-graphite-600 hover:text-carbon-950 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-white/60 dark:hover:bg-carbon-800/50',
              )}
              title={option.label}
            >
              <span className={cn('shrink-0', isActive ? 'text-brand-500' : 'text-slate-400 dark:text-slate-500')}>
                {option.icon}
              </span>
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  // Dropdown variant (Header default)
  return (
    <div ref={containerRef} className={cn('relative inline-block text-left', className)}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={`Current theme: ${theme} (active: ${resolvedTheme}). Click to choose theme.`}
        title={`Theme: ${theme.toUpperCase()} (${resolvedTheme} active). Click to change.`}
        className={cn(
          'relative flex h-9 w-9 items-center justify-center rounded-[10px] border border-concrete-200 bg-white p-2 text-graphite-600 transition-all hover:border-carbon-950 hover:bg-concrete-100 hover:text-carbon-950 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-carbon-800 dark:bg-carbon-900 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:bg-carbon-800 dark:hover:text-white cursor-pointer',
          isOpen && 'ring-2 ring-brand-500/30 border-brand-500/60 dark:border-brand-400/60',
        )}
      >
        {theme === 'light' ? (
          <Sun className="h-4 w-4 text-brand-500 dark:text-brand-400 transition-transform hover:rotate-45" />
        ) : theme === 'dark' ? (
          <Moon className="h-4 w-4 text-brand-500 dark:text-brand-400 transition-transform hover:-rotate-12" />
        ) : (
          <Laptop className="h-4 w-4 text-brand-500 dark:text-brand-400 transition-transform" />
        )}
        {theme === 'system' && (
          <span
            className={cn(
              'absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full ring-1 ring-white dark:ring-slate-900',
              resolvedTheme === 'dark' ? 'bg-brand-400' : 'bg-brand-500',
            )}
          />
        )}
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="Theme options"
          className={cn(
            'absolute z-50 mt-2 w-36 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          <div className="space-y-0.5">
            {themeOptions.map((option) => {
              const isSelected = theme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setTheme(option.value);
                    setIsOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    isSelected
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className={cn('shrink-0', isSelected ? 'text-brand-500' : 'text-slate-500 dark:text-slate-400')}>
                      {option.icon}
                    </span>
                    <span>{option.label}</span>
                  </div>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default ThemeToggle;
