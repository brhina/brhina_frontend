import {
  forwardRef,
  useId,
  type SelectHTMLAttributes,
} from 'react';
import type { FieldError } from 'react-hook-form';
import type { Option } from '../../types/common.types';
import { cn } from '../../utils/cn';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: FieldError | string;
  helperText?: string;
  options?: Option[];
  wrapperClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      error,
      helperText,
      options,
      id: explicitId,
      disabled,
      required,
      className,
      wrapperClassName,
      children,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const id = explicitId || generatedId;
    const errorId = `${id}-error`;
    const helperId = `${id}-helper`;

    const errorMessage = typeof error === 'string' ? error : error?.message;
    const isRequired = required || (typeof label === 'string' && label.trim().endsWith('*'));
    const hasTrailingAsterisk = typeof label === 'string' && label.trim().endsWith('*');

    return (
      <div className={cn('w-full space-y-1.5', wrapperClassName)}>
        {label && (
          <label
            htmlFor={id}
            className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors"
          >
            {label}
            {required && !hasTrailingAsterisk && (
              <span className="ml-1 text-brand-500 font-bold" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}

        <div className="relative rounded-xl">
          <select
            ref={ref}
            id={id}
            disabled={disabled}
            required={isRequired}
            aria-invalid={!!errorMessage}
            aria-describedby={
              errorMessage ? errorId : helperText ? helperId : undefined
            }
            className={cn(
              'block w-full min-h-[42px] appearance-none rounded-xl border bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 shadow-2xs transition-all',
              'focus:outline-none focus:ring-2 focus:ring-offset-0 dark:bg-slate-950/80 dark:text-slate-100',
              'disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 dark:disabled:bg-slate-900/60 dark:disabled:text-slate-500',
              errorMessage
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500 dark:focus:ring-red-500/20'
                : 'border-slate-300 hover:border-slate-400 focus:border-brand-500 focus:ring-brand-500/20 dark:border-slate-700 dark:hover:border-slate-600 dark:focus:border-brand-400 dark:focus:ring-brand-400/25',
              className,
            )}
            {...props}
          >
            {options
              ? options.map((opt) => (
                  <option
                    key={String(opt.value)}
                    value={opt.value}
                    disabled={opt.disabled}
                  >
                    {opt.label}
                  </option>
                ))
              : children}
          </select>

          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 dark:text-slate-500">
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>

        {errorMessage ? (
          <p id={errorId} className="text-xs text-red-600 dark:text-red-400 font-medium">
            {errorMessage}
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-xs text-slate-500 dark:text-slate-400">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  },
);

Select.displayName = 'Select';
