import { Link, useInRouterContext } from 'react-router';
import { ShieldCheck } from 'lucide-react';
import { Checkbox } from '@/shared/ui/checkbox';

export interface PrivacyNoticeProps {
  /** Whether to render an explicit required consent checkbox */
  requireConsent?: boolean;
  checked?: boolean;
  onConsentChange?: (checked: boolean) => void;
  error?: string;
  purpose?: string;
  className?: string;
}

export function PrivacyNotice({
  requireConsent = false,
  checked = false,
  onConsentChange,
  error,
  purpose = 'responding to your request and delivering our services',
  className = '',
}: PrivacyNoticeProps) {
  const inRouter = useInRouterContext();

  const renderPolicyLink = (to: string, label: string) =>
    inRouter ? (
      <Link
        to={to}
        className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
      >
        {label}
      </Link>
    ) : (
      <a
        href={to}
        className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
      >
        {label}
      </a>
    );

  return (
    <div className={`space-y-2 ${className}`}>
      {requireConsent && onConsentChange ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
          <Checkbox
            checked={checked}
            onChange={(e) => onConsentChange(e.target.checked)}
            label={
              <span className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                I agree to the{' '}
                {renderPolicyLink('/privacy-policy', 'Privacy Policy')}{' '}
                and{' '}
                {renderPolicyLink('/terms-of-service', 'Terms of Service')}{' '}
                for {purpose}.
              </span>
            }
          />
          {error && (
            <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{error}</p>
          )}
        </div>
      ) : (
        <p className="flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand-500 mt-0.5" />
          <span>
            Your information is processed solely for {purpose} in accordance with our{' '}
            {renderPolicyLink('/privacy-policy', 'Privacy Policy')}{' '}
            and{' '}
            {renderPolicyLink('/terms-of-service', 'Terms of Service')}
            .
          </span>
        </p>
      )}
    </div>
  );
}
