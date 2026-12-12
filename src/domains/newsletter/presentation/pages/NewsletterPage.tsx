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
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  Audience & Newsletter Engine
                </h1>
                <Badge variant="brand" size="sm">
                  Subscribers Live
                </Badge>
              </div>
              <p className="text-slate-600 dark:text-slate-400 mt-1 text-sm">
                Monitor subscriber acquisition channels, manage tags, and export active subscribers.
              </p>
            </div>

            {/* View Switcher: Table vs Public preview */}
            <div className="flex items-center gap-3">
              <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setActiveAdminView('table')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    activeAdminView === 'table'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Subscribers Table
                </button>
                <button
                  type="button"
                  onClick={() => setActiveAdminView('public')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    activeAdminView === 'public'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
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
    <div className="mx-auto max-w-3xl space-y-8 py-4">
      <header className="space-y-4 text-center">
        <Badge variant="brand" size="md">{content.badge}</Badge>
        <Heading className="text-3xl font-black tracking-tight text-balance text-slate-900 sm:text-4xl dark:text-white">
          {content.title}
        </Heading>
        <p className="mx-auto max-w-2xl leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
          {content.description}
        </p>
      </header>

      <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-9 dark:border-slate-800 dark:bg-slate-900">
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
