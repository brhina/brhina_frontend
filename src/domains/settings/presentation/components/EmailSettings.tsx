import { useMutation, useQuery } from '@tanstack/react-query';
import { Mail } from 'lucide-react';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { Button } from '@/shared/ui/button';
import { settingsApi } from '../../infrastructure/settings.api';

export function EmailSettings({ canWrite }: { canWrite: boolean }) {
  const status = useQuery({
    queryKey: queryKeys.settings.mail(),
    queryFn: settingsApi.mailStatus,
  });
  const test = useMutation({ mutationFn: settingsApi.testMail, retry: false });
  const mail = status.data;

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <Mail aria-hidden="true" className="h-5 w-5 text-brand-500" /> Email delivery with Resend
      </h2>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        The backend manages sender addresses and credentials. Changes to its environment take effect
        after restart.
      </p>
      {status.isPending && <p role="status">Checking configuration…</p>}
      {status.error && <p role="alert">{status.error.message}</p>}
      {mail && (
        <dl className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
          {[
            ['Configuration', mail.configured ? 'Configured' : 'Needs attention'],
            ['Sender', mail.from || 'Missing or invalid sender'],
            ['Replies', mail.replyToConfigured ? 'Custom reply address' : 'Sender address'],
            ['Internal alerts', mail.adminConfigured ? 'Inbox configured' : 'Missing inbox'],
            ['Webhook signing secret', mail.webhookConfigured ? 'Configured' : 'Not set'],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-wrap justify-between gap-2 py-3">
              <dt className="font-medium">{label}</dt>
              <dd className="break-all text-slate-600 dark:text-slate-300">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          onClick={() => {
            test.reset();
            void status.refetch();
          }}
          disabled={status.isFetching || test.isPending}
        >
          Refresh status
        </Button>
        {canWrite && (
          <Button
            disabled={!mail?.configured}
            isLoading={test.isPending}
            onClick={() => test.mutate()}
          >
            Send simulator test
          </Button>
        )}
      </div>
      {canWrite && (
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Each test uses one send from the Resend quota and goes only to delivered@resend.dev.
        </p>
      )}
      {test.error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {test.error.message}
        </p>
      )}
      {test.isSuccess && (
        <p role="status" className="break-words text-sm text-emerald-700 dark:text-emerald-400">
          Resend accepted the test. Check message <code>{test.data.id}</code> in Resend for delivery
          status.
        </p>
      )}
    </section>
  );
}
