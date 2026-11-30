import { SlidersHorizontal, CheckCircle2, XCircle } from 'lucide-react';
import { useConsentStore } from '@/core/consent/consent.store';
import { useLegalSettings } from '@/domains/settings/application/use-cases/usePublicSettings';
import { Button } from '@/shared/ui/button';
import {
  LegalDocumentShell,
  type LegalSection,
} from '../components/LegalDocumentShell';

export function CookiePolicyPage() {
  const legal = useLegalSettings();
  const { analytics, hasResponded, updatedAt, acceptAll, rejectOptional, openPreferences } =
    useConsentStore();

  const preferenceBanner = (
    <div className="rounded-2xl border border-brand-500/25 bg-brand-500/5 p-5 dark:border-brand-500/30 dark:bg-brand-950/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          {analytics ? (
            <CheckCircle2 className="h-4 w-4 text-brand-500" />
          ) : (
            <XCircle className="h-4 w-4 text-slate-400" />
          )}
          <span>
            Current Telemetry Status:{' '}
            {analytics ? 'Enabled (Essential + Optional Telemetry)' : 'Essential Only'}
          </span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {hasResponded && updatedAt
            ? `Last updated ${new Date(updatedAt).toLocaleString()}.`
            : 'No optional telemetry is active until you explicitly opt in.'}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <Button type="button" variant="outline" size="sm" onClick={openPreferences} className="gap-1.5 text-xs">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Customize</span>
        </Button>
        {analytics ? (
          <Button type="button" variant="outline" size="sm" onClick={rejectOptional} className="text-xs">
            Switch to Essential Only
          </Button>
        ) : (
          <Button type="button" variant="primary" size="sm" onClick={acceptAll} className="text-xs">
            Enable Telemetry
          </Button>
        )}
      </div>
    </div>
  );

  const sections: LegalSection[] = [
    {
      id: 'what-we-use',
      title: 'How We Use Browser Storage & Cookies',
      content: (
        <p>
          {legal.entityName} minimizes client-side tracking. We do <strong>not</strong> load third-party advertising networks, cross-site behavioral tracking pixels, or retargeting cookies. Instead, we use minimal first-party browser storage (<code className="font-mono">localStorage</code>) strictly for essential interface functionality and, only with your explicit opt-in consent, anonymized product telemetry.
        </p>
      ),
    },
    {
      id: 'inventory',
      title: 'Exact Storage & Telemetry Inventory',
      content: (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white">
                <th className="py-2.5 pr-4 font-bold">Identifier / Endpoint</th>
                <th className="py-2.5 pr-4 font-bold">Category</th>
                <th className="py-2.5 pr-4 font-bold">Purpose</th>
                <th className="py-2.5 font-bold">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr>
                <td className="py-2.5 pr-4 font-mono">veyroo_ui_state / veyroo_theme</td>
                <td className="py-2.5 pr-4 font-semibold">Strictly Necessary</td>
                <td className="py-2.5">Stores light/dark theme and workspace layout state</td>
                <td className="py-2.5">Persistent until cleared</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono">veyroo_cookie_consent</td>
                <td className="py-2.5 pr-4 font-semibold">Strictly Necessary</td>
                <td className="py-2.5">Remembers your privacy &amp; telemetry consent choice</td>
                <td className="py-2.5">Persistent until cleared</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono">veyroo_auth_session</td>
                <td className="py-2.5 pr-4 font-semibold">Strictly Necessary (Auth only)</td>
                <td className="py-2.5">Maintains authenticated operator/user session tokens when signed in</td>
                <td className="py-2.5">Cleared on sign out / 7d refresh expiry</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono">First-party telemetry (/analytics/track)</td>
                <td className="py-2.5 pr-4 font-semibold">Optional (Opt-in)</td>
                <td className="py-2.5">Measures page traffic and performance with IP anonymization</td>
                <td className="py-2.5 font-mono">{legal.retentionAnalyticsDays} days</td>
              </tr>
            </tbody>
          </table>
        </div>
      ),
    },
    {
      id: 'managing-preferences',
      title: 'Managing or Withdrawing Consent',
      content: (
        <>
          <p>
            You can update or withdraw your consent at any time using the controls at the top of this page, the <strong>Cookie Preferences</strong> button in the site footer, or by clearing site storage in your browser settings.
          </p>
          <p>
            When optional telemetry is disabled, the platform blocks all outbound calls to <code className="font-mono">/api/v1/analytics/track</code> at runtime.
          </p>
        </>
      ),
    },
  ];

  return (
    <LegalDocumentShell
      badge="Transparency & Consent"
      title="Cookie & Telemetry Policy"
      subtitle={`Clear disclosure of every browser storage key and optional telemetry signal used across the ${legal.entityName} platform.`}
      contactEmail={legal.privacyEmail}
      contactLabel="Privacy Team"
      headerExtra={preferenceBanner}
      sections={sections}
    />
  );
}

export default CookiePolicyPage;
export { CookiePolicyPage as Component };
