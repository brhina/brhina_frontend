import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Mail } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { newsletterApi } from '../../infrastructure/newsletter.api';

export function NewsletterActionPage() {
  const { pathname, hash } = useLocation();
  return (
    <NewsletterAction
      key={pathname + hash}
      unsubscribe={pathname.endsWith('/unsubscribe')}
      token={hash.slice(1)}
    />
  );
}

function NewsletterAction({ unsubscribe, token }: { unsubscribe: boolean; token: string }) {
  const queryClient = useQueryClient();
  const valid = unsubscribe
    ? /^[\w-]{1,340}\.[\w-]{43}$/.test(token)
    : /^[a-f0-9]{64}$/.test(token);
  const action = useMutation({
    mutationFn: async () =>
      unsubscribe ? newsletterApi.unsubscribeByToken(token) : newsletterApi.confirm(token),
    retry: false,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.newsletter.all }),
  });
  const label = unsubscribe ? 'Unsubscribe' : 'Confirm subscription';
  const title = action.isSuccess
    ? unsubscribe
      ? 'You’re unsubscribed'
      : 'Subscription confirmed'
    : valid
      ? label
      : 'Incomplete email link';
  const Icon = action.isSuccess ? CheckCircle2 : Mail;

  return (
    <Card className="space-y-5 p-7 text-center">
      <Icon className="mx-auto h-9 w-9 text-brand-500" aria-hidden="true" />
      <h1 className="text-2xl font-bold">{title}</h1>
      <p role="status" className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {action.isSuccess
          ? action.data.message
          : !valid
            ? 'Open the complete link from your most recent email or manage your subscription below.'
            : unsubscribe
              ? 'Stop receiving the Veyroo Tech newsletter at this email address.'
              : 'Confirm your email address to start receiving the Veyroo Tech newsletter.'}
      </p>
      {action.error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {action.error.message} Use the latest link or manage your subscription below.
        </p>
      )}
      {valid && !action.isSuccess && (
        <Button
          type="button"
          className="w-full"
          isLoading={action.isPending}
          onClick={() => action.mutate()}
        >
          {label}
        </Button>
      )}
      <Link className="block text-sm font-medium underline" to="/newsletter" replace>
        Manage subscription
      </Link>
    </Card>
  );
}

export { NewsletterActionPage as Component };
