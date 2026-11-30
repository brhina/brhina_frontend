import { useState } from 'react';
import { Link } from 'react-router';
import { Cookie, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { useConsentStore } from '@/core/consent/consent.store';
import { useLegalSettings } from '@/domains/settings/application/use-cases/usePublicSettings';
import { Button } from '@/shared/ui/button';
import { Modal } from '@/shared/ui/modal';
import { Checkbox } from '@/shared/ui/checkbox';

function ConsentPreferencesModal({
  initialAnalytics,
  onClose,
  onSave,
  onAcceptAll,
  onRejectOptional,
}: {
  initialAnalytics: boolean;
  onClose: () => void;
  onSave: (prefs: { analytics: boolean }) => void;
  onAcceptAll: () => void;
  onRejectOptional: () => void;
}) {
  const [draftAnalytics, setDraftAnalytics] = useState(initialAnalytics);

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Privacy & Cookie Preferences"
      description="Manage how Veyroo Tech stores local state and optional telemetry."
      size="md"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRejectOptional}
          >
            Essential Only
          </Button>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onSave({ analytics: draftAnalytics })}
            >
              Save Preferences
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={onAcceptAll}
            >
              Accept All
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60 space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <ShieldCheck className="h-4 w-4 text-brand-500" />
              <span>Strictly Necessary Storage</span>
            </div>
            <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:text-brand-300">
              Always Active
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Required for visual theme preferences (<code className="font-mono">veyroo_ui_state</code>), consent decisions (<code className="font-mono">veyroo_cookie_consent</code>), and authenticated operator sessions (<code className="font-mono">veyroo_auth_session</code>).
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-2">
          <Checkbox
            id="consent-analytics-toggle"
            checked={draftAnalytics}
            onChange={(e) => setDraftAnalytics(e.target.checked)}
            label="First-Party Product Telemetry (Optional)"
            description="Allows anonymized page-view and interaction metrics (IP addresses are truncated before storage) to improve engineering content and performance."
          />
        </div>
      </div>
    </Modal>
  );
}

export function CookieConsentBanner() {
  const {
    analytics,
    hasResponded,
    preferencesModalOpen,
    acceptAll,
    rejectOptional,
    savePreferences,
    openPreferences,
    closePreferences,
  } = useConsentStore();

  const legal = useLegalSettings();

  const showBanner = legal.cookieConsentEnabled !== false && !hasResponded && !preferencesModalOpen;

  return (
    <>
      {showBanner && (
        <aside
          aria-label="Cookie and privacy consent"
          role="region"
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-4xl rounded-2xl border border-slate-200/95 bg-white/95 p-4 sm:p-5 shadow-2xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400">
                <Cookie className="h-5 w-5" />
              </div>
              <div className="space-y-1 text-xs">
                <p className="font-bold text-slate-900 dark:text-white text-sm">
                  Privacy &amp; Telemetry Preferences
                </p>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  We use strictly necessary browser storage for theme preferences and authenticated sessions. Optional first-party product telemetry is disabled unless you consent. See our{' '}
                  <Link
                    to="/cookie-policy"
                    className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
                  >
                    Cookie Policy
                  </Link>{' '}
                  and{' '}
                  <Link
                    to="/privacy-policy"
                    className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={openPreferences}
                className="text-xs gap-1.5"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Customize</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={rejectOptional}
                className="text-xs"
              >
                Essential Only
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={acceptAll}
                className="text-xs"
              >
                Accept All
              </Button>
            </div>
          </div>
        </aside>
      )}

      {preferencesModalOpen && (
        <ConsentPreferencesModal
          initialAnalytics={analytics}
          onClose={closePreferences}
          onSave={savePreferences}
          onAcceptAll={acceptAll}
          onRejectOptional={rejectOptional}
        />
      )}
    </>
  );
}
