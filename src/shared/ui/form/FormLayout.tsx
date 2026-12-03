import {
  forwardRef,
  type FormHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '../../utils/cn';

export interface FormProps extends FormHTMLAttributes<HTMLFormElement> {}

/**
 * Root form container establishing a CSS container-query context (`@container`)
 * so nested responsive grids adapt to the actual modal/drawer/column width
 * rather than the viewport width.
 */
export const Form = forwardRef<HTMLFormElement, FormProps>(
  ({ className, ...props }, ref) => {
    return (
      <form
        ref={ref}
        className={cn('@container w-full space-y-6', className)}
        {...props}
      />
    );
  },
);

Form.displayName = 'Form';

export const FormContainer = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('@container w-full space-y-6', className)}
        {...props}
      />
    );
  },
);

FormContainer.displayName = 'FormContainer';

export interface FormSectionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  variant?: 'plain' | 'surface';
}

export function FormSection({
  title,
  description,
  action,
  variant = 'plain',
  className,
  children,
  ...props
}: FormSectionProps) {
  return (
    <section
      className={cn(
        'space-y-4',
        variant === 'surface' &&
          'rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/60',
        className,
      )}
      {...props}
    >
      {(title || description || action) && (
        <div
          className={cn(
            'flex flex-wrap items-center justify-between gap-3',
            variant === 'plain' &&
              'border-b border-slate-200 pb-2 dark:border-slate-800',
          )}
        >
          <div className="space-y-0.5 min-w-0">
            {title && (
              <h3
                className={cn(
                  'font-semibold uppercase tracking-wider',
                  variant === 'surface'
                    ? 'text-xs font-bold text-slate-700 dark:text-slate-300'
                    : 'text-sm text-slate-900 dark:text-white',
                )}
              >
                {title}
              </h3>
            )}
            {description && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {description}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}

      {children}
    </section>
  );
}

export interface FormGridProps extends HTMLAttributes<HTMLDivElement> {
  columns?: 1 | 2;
}

/**
 * Container-aware responsive field grid capped at 2 columns (`@md:grid-cols-2`)
 * so form inputs never get cramped into 3- or 4-column rows inside drawers,
 * modals, or narrow sidebars.
 */
export function FormGrid({
  columns = 2,
  className,
  children,
  ...props
}: FormGridProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-4',
        columns === 2 && '@md:grid-cols-2',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface FormActionsProps extends HTMLAttributes<HTMLDivElement> {
  align?: 'end' | 'between';
}

export function FormActions({
  align = 'end',
  className,
  children,
  ...props
}: FormActionsProps) {
  return (
    <div
      className={cn(
        'flex flex-col-reverse @sm:flex-row items-stretch @sm:items-center gap-3 pt-4 border-t border-slate-200 dark:border-slate-800',
        align === 'between' ? '@sm:justify-between' : '@sm:justify-end',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
