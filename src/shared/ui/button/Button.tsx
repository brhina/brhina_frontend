import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Spinner } from '../spinner/Spinner';

export type ButtonVariant =
  | 'primary'
  | 'carbon'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'success';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-500 text-white hover:bg-brand-600 active:bg-brand-700 focus-visible:ring-brand-500 border border-transparent shadow-xs hover:shadow-sm dark:bg-brand-600 dark:hover:bg-brand-500',
  carbon:
    'bg-carbon-950 text-white hover:bg-carbon-900 active:bg-carbon-800 focus-visible:ring-carbon-950 border border-transparent shadow-xs dark:bg-white dark:text-carbon-950 dark:hover:bg-concrete-200',
  secondary:
    'bg-concrete-100 text-carbon-950 hover:bg-concrete-200 active:bg-concrete-300 focus-visible:ring-graphite-500 border border-transparent dark:bg-carbon-800 dark:text-zinc-200 dark:hover:bg-zinc-700',
  outline:
    'border border-concrete-300 bg-white text-carbon-950 hover:border-carbon-950 hover:bg-concrete-100 active:bg-concrete-200 focus-visible:ring-brand-500 dark:border-zinc-700 dark:bg-transparent dark:text-zinc-200 dark:hover:border-zinc-400 dark:hover:bg-carbon-900',
  ghost:
    'bg-transparent text-graphite-600 hover:bg-concrete-100 hover:text-carbon-950 active:bg-concrete-200 focus-visible:ring-graphite-500 border border-transparent dark:text-zinc-300 dark:hover:bg-carbon-800 dark:hover:text-white',
  danger:
    'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 focus-visible:ring-red-500 border border-transparent shadow-xs dark:bg-red-600 dark:hover:bg-red-700',
  success:
    'bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800 focus-visible:ring-emerald-500 border border-transparent shadow-xs dark:bg-emerald-600 dark:hover:bg-emerald-700',
};

const sizeClasses: Record<ButtonSize, string> = {
  xs: 'px-2.5 py-1 text-xs rounded-lg gap-1.5',
  sm: 'px-3.5 py-2 text-xs font-semibold rounded-[10px] gap-1.5',
  md: 'px-4.5 py-2.5 text-sm font-semibold rounded-[10px] gap-2',
  lg: 'px-6 py-3 text-base font-semibold rounded-[10px] gap-2.5',
  xl: 'px-7 py-3.5 text-lg font-bold rounded-xl gap-3',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled = false,
      className,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-all duration-150 active:scale-[0.98]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900',
          'disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed select-none cursor-pointer',
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {isLoading && (
          <Spinner
            size={size === 'xs' || size === 'sm' ? 'xs' : 'sm'}
            variant="current"
            className="shrink-0"
          />
        )}
        {!isLoading && leftIcon && <span className="shrink-0">{leftIcon}</span>}
        {children && <span>{children}</span>}
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  },
);

Button.displayName = 'Button';
