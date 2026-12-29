import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type BadgeVariant =
  | 'brand'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

export type BadgeStyle = 'subtle' | 'solid' | 'outline';
export type BadgeSize = 'sm' | 'md' | 'lg';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  styleVariant?: BadgeStyle;
  size?: BadgeSize;
  dot?: boolean;
  icon?: ReactNode;
}

const subtleVariants: Record<BadgeVariant, string> = {
  brand: 'bg-brand-50 text-brand-700 border-brand-200 dark:bg-brand-950/60 dark:text-brand-300 dark:border-brand-800/70',
  neutral: 'bg-concrete-100 text-graphite-600 border-concrete-200 dark:bg-carbon-800 dark:text-zinc-300 dark:border-zinc-700',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
  warning: 'bg-amber-50 text-amber-700 border-amber-300/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
  danger: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/70',
  info: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/70',
};

const solidVariants: Record<BadgeVariant, string> = {
  brand: 'bg-brand-600 text-white border-transparent',
  neutral: 'bg-carbon-950 text-white border-transparent dark:bg-zinc-200 dark:text-carbon-950',
  success: 'bg-emerald-600 text-white border-transparent',
  warning: 'bg-amber-600 text-white border-transparent',
  danger: 'bg-red-600 text-white border-transparent',
  info: 'bg-sky-600 text-white border-transparent',
};

const outlineVariants: Record<BadgeVariant, string> = {
  brand: 'bg-transparent text-brand-700 border-brand-400 dark:text-brand-400 dark:border-brand-500',
  neutral: 'bg-transparent text-graphite-600 border-concrete-300 dark:text-zinc-300 dark:border-zinc-600',
  success: 'bg-transparent text-emerald-700 border-emerald-400 dark:text-emerald-400 dark:border-emerald-600',
  warning: 'bg-transparent text-amber-700 border-amber-400 dark:text-amber-400 dark:border-amber-600',
  danger: 'bg-transparent text-red-700 border-red-400 dark:text-red-400 dark:border-red-600',
  info: 'bg-transparent text-sky-700 border-sky-400 dark:text-sky-400 dark:border-sky-600',
};

const dotColors: Record<BadgeVariant, string> = {
  brand: 'bg-brand-500',
  neutral: 'bg-graphite-500 dark:bg-zinc-400',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
  info: 'bg-sky-500',
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'px-1.5 py-0.5 text-[11px] gap-1',
  md: 'px-2.5 py-0.5 text-xs gap-1.5',
  lg: 'px-3 py-1 text-sm gap-2',
};

export function Badge({
  variant = 'brand',
  styleVariant = 'subtle',
  size = 'md',
  dot = false,
  icon,
  className,
  children,
  ...props
}: BadgeProps) {
  const styleClass =
    styleVariant === 'solid'
      ? solidVariants[variant]
      : styleVariant === 'outline'
        ? outlineVariants[variant]
        : subtleVariants[variant];

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full border transition-colors',
        sizeClasses[size],
        styleClass,
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn('w-1.5 h-1.5 rounded-full shrink-0', dotColors[variant])}
          aria-hidden="true"
        />
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      {children && <span>{children}</span>}
    </span>
  );
}
