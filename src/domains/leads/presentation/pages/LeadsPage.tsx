import { useSearchParams } from 'react-router';
import { useState } from 'react';
import { useAuthStore } from '@/core/auth/auth.store';
import { LeadForm } from '../components/LeadForm';
import { LeadTable } from '../components/LeadTable';
import { useExportLeads } from '../../application/use-cases/useExportLeads';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import {
  ShieldCheck,
  Zap,
  Users,
} from 'lucide-react';

export function LeadsPage() {
  const [searchParams] = useSearchParams();
  const service = searchParams.get('service') || undefined;
  const { user, hasPermission } = useAuthStore();
  const canViewCRM = Boolean(user?.isAdmin || hasPermission('leads:read'));

  const [activeView, setActiveView] = useState<'crm' | 'form'>('crm');
  const { exportCsv, isExporting } = useExportLeads();

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* AUTHORIZED STAFF CRM HEADER */}
      {canViewCRM ? (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-concrete-200 dark:border-carbon-800">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl sm:text-[28px] font-extrabold tracking-[-0.025em] text-carbon-950 dark:text-white">
                  Lead Generation Pipeline
                </h1>
                <Badge variant="success" size="sm" dot className="font-mono text-[10px] font-bold uppercase tracking-wider">
                  CRM Live
                </Badge>
              </div>
              <p className="text-graphite-600 dark:text-zinc-400 mt-1 text-sm">
                Review, qualify, score, and convert enterprise inbound opportunities.
              </p>
            </div>

            {/* INLINE ADMIN CONTROLS */}
            <div className="flex items-center gap-3">
              {/* View Switcher (CRM Table vs Visitor Form Preview) */}
              <div className="flex bg-concrete-100 dark:bg-carbon-800 rounded-[10px] p-0.5 border border-concrete-200 dark:border-zinc-700">
                <button
                  type="button"
                  onClick={() => setActiveView('crm')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-all cursor-pointer ${
                    activeView === 'crm'
                      ? 'bg-white dark:bg-carbon-950 text-carbon-950 dark:text-white shadow-xs'
                      : 'text-graphite-600 dark:text-zinc-400 hover:text-carbon-950 dark:hover:text-white'
                  }`}
                >
                  CRM Table
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('form')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-all cursor-pointer ${
                    activeView === 'form'
                      ? 'bg-white dark:bg-carbon-950 text-carbon-950 dark:text-white shadow-xs'
                      : 'text-graphite-600 dark:text-zinc-400 hover:text-carbon-950 dark:hover:text-white'
                  }`}
                >
                  Public Intake Preview
                </button>
              </div>

              {/* CSV Export Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={exportCsv}
                isLoading={isExporting}
              >
                Export CSV
              </Button>
            </div>
          </div>

          {/* ACTIVE CONTENT */}
          {activeView === 'crm' ? (
            <LeadTable />
          ) : (
            <div className="max-w-2xl mx-auto py-4">
              <div className="mb-6 p-4 rounded-xl bg-brand-50 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-800 text-xs text-brand-800 dark:text-brand-300 flex items-center justify-between">
                <span>Displaying visitor intake experience as seen by prospective clients.</span>
                <Button size="sm" variant="ghost" onClick={() => setActiveView('crm')}>
                  Back to Table
                </Button>
              </div>
              <div className="bg-white dark:bg-carbon-900 p-8 rounded-2xl border border-concrete-200 dark:border-carbon-800">
                <LeadForm initialService={service} />
              </div>
            </div>
          )}
        </div>
      ) : (
        /* PUBLIC VISITOR HIGH-CONVERTING INBOUND INTAKE */
        <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-10 lg:gap-12 py-4">
          <div className="lg:col-span-5 space-y-6">
            <Badge variant="brand" size="md" dot className="font-mono text-[10px] font-bold uppercase tracking-wider">
              Request a quote
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-carbon-950 dark:text-white tracking-[-0.03em] leading-[1.06]">
              Start your project with Veyroo Tech
            </h1>
            <p className="text-base text-graphite-600 dark:text-zinc-300 leading-relaxed">
              Tell us what you want to improve, who uses it, and your ideal timeline.
            </p>

            {/* Simple Value Indicators */}
            <div className="space-y-3 pt-2 border-t border-concrete-200 dark:border-carbon-800">
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white dark:bg-carbon-900 border border-concrete-200 dark:border-carbon-800">
                <Zap className="w-5 h-5 text-brand-600 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-carbon-950 dark:text-white">Your goal</div>
                  <div className="text-[11px] text-graphite-500 dark:text-zinc-400">What should get easier?</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white dark:bg-carbon-900 border border-concrete-200 dark:border-carbon-800">
                <ShieldCheck className="w-5 h-5 text-brand-600 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-carbon-950 dark:text-white">Your budget</div>
                  <div className="text-[11px] text-graphite-500 dark:text-zinc-400">An estimate is fine</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white dark:bg-carbon-900 border border-concrete-200 dark:border-carbon-800">
                <Users className="w-5 h-5 text-brand-600 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-carbon-950 dark:text-white">Your timing</div>
                  <div className="text-[11px] text-graphite-500 dark:text-zinc-400">When do you need help?</div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Card */}
          <div className="lg:col-span-7 bg-white dark:bg-carbon-900 p-6 sm:p-10 rounded-2xl border border-concrete-200 dark:border-carbon-800">
            <LeadForm initialService={service} />
          </div>
        </div>
      )}
    </div>
  );
}

export default LeadsPage;
export { LeadsPage as Component };
