import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

export interface HeaderBannerProps {
  title?: ReactNode;
  description?: ReactNode;
  /** Renders placeholder lines while settings-backed copy is loading. */
  isLoading?: boolean;
  children?: ReactNode;
  className?: string;
  titleClassName?: string;
  descriptionClassName?: string;
}

export function HeaderBanner({
  title,
  description,
  isLoading = false,
  children,
  className = '',
  titleClassName = '',
  descriptionClassName = '',
}: HeaderBannerProps) {
  if (isLoading) {
    return (
      <div
        className={cn('w-full py-2 sm:py-3 animate-pulse', className)}
        aria-busy="true"
        aria-label="Loading page content"
      >
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-2.5 text-center">
          <div className="h-7 w-64 max-w-full rounded-lg bg-concrete-200 dark:bg-carbon-800" />
          <div className="w-full max-w-xl space-y-2">
            <div className="mx-auto h-4 w-full rounded-lg bg-concrete-200/80 dark:bg-carbon-800/80" />
            <div className="mx-auto h-4 w-2/3 rounded-lg bg-concrete-200/60 dark:bg-carbon-800/60" />
          </div>
        </div>
      </div>
    );
  }

  if (!title && !description && !children) {
    return null;
  }

  return (
    <div className={cn('w-full py-2 sm:py-3', className)}>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-2.5 text-center">
        {title && (
          <h1
            className={cn(
              'font-display text-xl font-extrabold tracking-[-0.025em] text-carbon-950 text-balance sm:text-2xl dark:text-white',
              titleClassName,
            )}
          >
            {title}
          </h1>
        )}

        {description && (
          <p
            className={cn(
              'max-w-2xl text-sm leading-relaxed text-graphite-600 text-balance sm:text-[15px] dark:text-zinc-300',
              descriptionClassName,
            )}
          >
            {description}
          </p>
        )}

        {children && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1.5">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}

export default HeaderBanner;
