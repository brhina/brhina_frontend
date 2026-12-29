import { Link, useSearchParams } from 'react-router';
import { useState } from 'react';
import { Mail, MapPin, Clock, Phone, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { ContactForm } from '../components/ContactForm';
import { ContactTable } from '../components/ContactTable';
import { Badge } from '@/shared/ui/badge';
import { useCompanySettings } from '@/domains/settings/application/use-cases/usePublicSettings';
import { useContactPageContent } from '@/domains/settings/application/use-cases/usePageContent';
import { cn } from '@/shared/utils/cn';

export function ContactPage() {
  const [params] = useSearchParams();
  const subject = params.get('subject')?.slice(0, 250);
  const { user, hasPermission } = useAuthStore();
  const canManage = Boolean(user?.isAdmin || hasPermission('contact:read'));

  const [activeView, setActiveView] = useState<'inbox' | 'form'>('inbox');

  const { company } = useCompanySettings();
  const { content: contactContent, isLoading: isLoadingSettings } = useContactPageContent();

  const supportEmail = contactContent.supportEmail;
  const headquarters = contactContent.headquarters;
  const businessHours = contactContent.businessHours;
  const phoneNumber = company?.phone;

  return (
    <div className="w-full bg-white dark:bg-carbon-950">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
        {/* Staff Inbox Controls */}
        {canManage && (
          <div className="space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-concrete-200 pb-6 dark:border-carbon-800">
              <div className="space-y-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-brand-700 dark:text-brand-400">
                  Support Desk
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-carbon-950 dark:text-white">
                  Inquiries &amp; Support Desk
                </h1>
                <p className="text-sm text-graphite-600 dark:text-slate-300 max-w-2xl">
                  Triage incoming partnership requests, technical inquiries, and client collaborations with live status workflows.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="brand" size="sm">Inbox Live</Badge>
                <div className="flex items-center rounded-xl bg-concrete-100 p-0.5 dark:bg-carbon-900 border border-concrete-200 dark:border-carbon-800">
                  <button
                    type="button"
                    onClick={() => setActiveView('inbox')}
                    className={cn(
                      'px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer',
                      activeView === 'inbox'
                        ? 'bg-white dark:bg-carbon-800 text-carbon-950 dark:text-white shadow-xs'
                        : 'text-graphite-600 dark:text-zinc-400',
                    )}
                  >
                    Message Inbox
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView('form')}
                    className={cn(
                      'px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer',
                      activeView === 'form'
                        ? 'bg-white dark:bg-carbon-800 text-carbon-950 dark:text-white shadow-xs'
                        : 'text-graphite-600 dark:text-zinc-400',
                    )}
                  >
                    Contact Form Preview
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {canManage && activeView === 'inbox' ? (
          <ContactTable />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-12 lg:gap-16">
            {/* Left: Copy, Hairline Channels & Quick-Engage Paths */}
            <div className="lg:col-span-5 flex flex-col gap-8">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                  Accepting New Projects
                </span>
                {isLoadingSettings && !canManage ? (
                  <div className="space-y-3 animate-pulse">
                    <div className="h-12 w-3/4 rounded-lg bg-concrete-100 dark:bg-carbon-900" />
                    <div className="h-5 w-full rounded-lg bg-concrete-100 dark:bg-carbon-900" />
                  </div>
                ) : (
                  <>
                    <h1 className="font-display text-4xl sm:text-[50px] font-extrabold leading-[1.04] tracking-[-0.035em] text-carbon-950 dark:text-white text-balance">
                      {contactContent.title}
                    </h1>
                    <p className="text-base leading-7 text-graphite-600 dark:text-slate-300 max-w-md">
                      {contactContent.description}
                    </p>
                  </>
                )}
              </div>

              <div className="border-t border-carbon-950 dark:border-zinc-700 divide-y divide-concrete-200 dark:divide-carbon-800">
                <div className="flex items-start gap-4 py-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-800 dark:bg-brand-950/70 dark:text-brand-300">
                    <Mail className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                      Direct Email
                    </div>
                    <a
                      href={`mailto:${supportEmail}`}
                      className="text-[15px] font-semibold text-carbon-950 hover:text-brand-700 dark:text-white dark:hover:text-brand-400 break-all"
                    >
                      {supportEmail}
                    </a>
                    <div className="text-[13px] text-graphite-600 dark:text-slate-400">
                      Typical reply within 1 business day
                    </div>
                  </div>
                </div>

                {phoneNumber && (
                  <div className="flex items-start gap-4 py-5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-concrete-200 bg-concrete-100 text-carbon-950 dark:border-carbon-800 dark:bg-carbon-900 dark:text-white">
                      <Phone className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                        Corporate Phone
                      </div>
                      <a
                        href={`tel:${phoneNumber.replace(/\s+/g, '')}`}
                        className="text-[15px] font-semibold text-carbon-950 hover:text-brand-700 dark:text-white"
                      >
                        {phoneNumber}
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-4 py-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-concrete-200 bg-concrete-100 text-carbon-950 dark:border-carbon-800 dark:bg-carbon-900 dark:text-white">
                    <Clock className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                      Business Hours
                    </div>
                    <div className="text-[15px] font-semibold text-carbon-950 dark:text-white">
                      {businessHours}
                    </div>
                    <div className="text-[13px] text-graphite-600 dark:text-slate-400">
                      Flexible overlap for EU, UK &amp; US calls
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4 py-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-concrete-200 bg-concrete-100 text-carbon-950 dark:border-carbon-800 dark:bg-carbon-900 dark:text-white">
                    <MapPin className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                      Headquarters
                    </div>
                    <div className="text-[15px] font-semibold text-carbon-950 dark:text-white">
                      {headquarters}
                    </div>
                    <div className="text-[13px] text-graphite-600 dark:text-slate-400">
                      Working locally &amp; worldwide
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Engage Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Link
                  to="/consultations?book=true"
                  className="group flex flex-col gap-1.5 rounded-[14px] bg-carbon-950 p-5 text-white transition-colors hover:bg-zinc-900 dark:border dark:border-carbon-800"
                >
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-brand-500">
                    Fastest Path
                  </span>
                  <span className="font-display text-[17px] font-bold">Book a Technical Call</span>
                  <span className="inline-flex items-center gap-1 text-xs text-zinc-400 group-hover:text-white transition-colors">
                    <span>30-min discovery session</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
                <Link
                  to="/leads"
                  className="group flex flex-col gap-1.5 rounded-[14px] border border-concrete-200 bg-concrete-100 p-5 transition-colors hover:border-concrete-300 dark:border-carbon-800 dark:bg-carbon-900"
                >
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                    Planning
                  </span>
                  <span className="font-display text-[17px] font-bold text-carbon-950 dark:text-white">
                    Scope Estimator
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-graphite-600 dark:text-slate-400 group-hover:text-carbon-950 dark:group-hover:text-white transition-colors">
                    <span>Timeline &amp; budget range</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </div>

            {/* Right: Concrete Form Card */}
            <div className="lg:col-span-7 rounded-[20px] border border-concrete-200 bg-concrete-100/80 p-6 sm:p-10 dark:border-carbon-800 dark:bg-carbon-900">
              <div className="mb-6 flex items-center justify-between border-b border-concrete-200 pb-4 dark:border-carbon-800">
                <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-carbon-950 dark:text-white">
                  Tell us about your project
                </h2>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                  Direct Intake
                </span>
              </div>
              <ContactForm initialSubject={subject} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ContactPage;
export { ContactPage as Component };
