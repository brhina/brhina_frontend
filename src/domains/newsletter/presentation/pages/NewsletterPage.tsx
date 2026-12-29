import { useState } from 'react';
import { useAuthStore } from '@/core/auth/auth.store';
import { NewsletterSignupForm } from '../components/NewsletterSignupForm';
import { SubscriberTable } from '../components/SubscriberTable';
import { useUnsubscribe } from '../../application/use-cases/useUnsubscribe';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { CheckCircle2 } from 'lucide-react';
import { useNewsletterContent } from '@/domains/settings/application/use-cases/usePageContent';

export function NewsletterPage() {
  const { user, hasPermission } = useAuthStore();
  const canManage = Boolean(user?.isAdmin || hasPermission('newsletter:read'));

  const [activeAdminView, setActiveAdminView] = useState<'table' | 'public'>('table');
  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* AUTHORIZED STAFF AUDIENCE DESK */}
      {canManage ? (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-concrete-200 dark:border-carbon-800">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl sm:text-[28px] font-extrabold tracking-[-0.025em] text-carbon-950 dark:text-white">
                  Audience &amp; Newsletter Engine
                </h1>
                <Badge variant="success" size="sm" dot className="font-mono text-[10px] font-bold uppercase tracking-wider">
                  Subscribers Live
                </Badge>
              </div>
              <p className="text-graphite-600 dark:text-zinc-400 mt-1 text-sm">
                Monitor subscriber acquisition channels, manage tags, and export active subscribers.
              </p>
            </div>

            {/* View Switcher: Table vs Public preview */}
            <div className="flex items-center gap-3">
              <div className="flex bg-concrete-100 dark:bg-carbon-800 rounded-[10px] p-0.5 border border-concrete-200 dark:border-zinc-700">
                <button
                  type="button"
                  onClick={() => setActiveAdminView('table')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-all cursor-pointer ${
                    activeAdminView === 'table'
                      ? 'bg-white dark:bg-carbon-950 text-carbon-950 dark:text-white shadow-xs'
                      : 'text-graphite-600 dark:text-zinc-400 hover:text-carbon-950 dark:hover:text-white'
                  }`}
                >
                  Subscribers Table
                </button>
                <button
                  type="button"
                  onClick={() => setActiveAdminView('public')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-all cursor-pointer ${
                    activeAdminView === 'public'
                      ? 'bg-white dark:bg-carbon-950 text-carbon-950 dark:text-white shadow-xs'
                      : 'text-graphite-600 dark:text-zinc-400 hover:text-carbon-950 dark:hover:text-white'
                  }`}
                >
                  Public preview
                </button>
              </div>
            </div>
          </div>

          {activeAdminView === 'table' ? (
            <SubscriberTable />
          ) : (
            <div className="max-w-3xl mx-auto py-4">
              <div className="mb-6 p-4 rounded-xl bg-brand-50 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-800 text-xs text-brand-800 dark:text-brand-300 flex items-center justify-between">
                <span>This preview uses the live subscription forms.</span>
                <Button size="sm" variant="ghost" onClick={() => setActiveAdminView('table')}>
                  Back to Table
                </Button>
              </div>
              <NewsletterPreferences preview />
            </div>
          )}
        </div>
      ) : (
        <NewsletterPreferences />
      )}
    </div>
  );
}

function NewsletterPreferences({ preview = false }: { preview?: boolean }) {
  const { content } = useNewsletterContent();
  const Heading = preview ? 'h2' : 'h1';
  const [publicTab, setPublicTab] = useState<'subscribe' | 'unsubscribe'>('subscribe');

  // Unsubscribe form state
  const [unsubEmail, setUnsubEmail] = useState('');
  const [unsubReason, setUnsubReason] = useState('');
  const unsubscribe = useUnsubscribe();

  const handleUnsubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (unsubEmail.trim()) unsubscribe.mutate({ email: unsubEmail.trim(), reason: unsubReason });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-10 lg:gap-12 py-4">
      <header className="lg:col-span-5 space-y-4">
        <Badge variant="brand" size="md">{content.badge}</Badge>
        <Heading className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-balance text-carbon-950 dark:text-white">
          {content.title}
        </Heading>
        <p className="leading-relaxed text-graphite-600 sm:text-base dark:text-slate-300">
          {content.description}
        </p>
      </header>

      <div className="lg:col-span-7 space-y-6 rounded-2xl border border-concrete-200 bg-white p-6 sm:p-8 dark:border-carbon-800 dark:bg-carbon-900">
        <div className="flex gap-6 border-b border-slate-200 dark:border-slate-800">
          {(['subscribe', 'unsubscribe'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              aria-pressed={publicTab === tab}
              onClick={() => setPublicTab(tab)}
              className="border-b-2 border-transparent pb-3 text-sm font-semibold text-slate-600 aria-pressed:border-brand-600 aria-pressed:text-brand-700 dark:text-slate-300 dark:aria-pressed:text-brand-300"
            >
              {tab === 'subscribe' ? 'Subscribe' : 'Unsubscribe'}
            </button>
          ))}
        </div>

        {publicTab === 'subscribe' ? (
          <NewsletterSignupForm source="newsletter_page" />
        ) : unsubscribe.isSuccess ? (
          <div role="status" className="space-y-2 rounded-2xl bg-slate-50 p-6 text-center dark:bg-slate-800">
            <CheckCircle2 aria-hidden="true" className="mx-auto size-8 text-brand-500" />
            <p className="text-sm text-slate-700 dark:text-slate-300">{unsubscribe.data.message}</p>
          </div>
        ) : (
          <form onSubmit={handleUnsubscribe} className="space-y-4">
            {unsubscribe.error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{unsubscribe.error.message}</p>}
            <Input
              label="Email address to unsubscribe"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={unsubEmail}
              onChange={(e) => setUnsubEmail(e.target.value)}
              required
            />
            <Input
              label="Why are you leaving? (optional)"
              value={unsubReason}
              maxLength={500}
              onChange={(e) => setUnsubReason(e.target.value)}
            />
            <Button type="submit" variant="danger" isLoading={unsubscribe.isPending}>
              Confirm unsubscribe
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

export default NewsletterPage;
export { NewsletterPage as Component };
