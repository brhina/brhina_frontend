import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { authApi } from '@/domains/auth/infrastructure/auth.api';
import { newsletterApi } from '@/domains/newsletter/infrastructure/newsletter.api';
import { NewsletterActionPage } from '@/domains/newsletter/presentation/pages/NewsletterActionPage';
import { notificationsApi } from '@/domains/notifications/infrastructure/notifications.api';
import { settingsApi } from '@/domains/settings/infrastructure/settings.api';
import { EmailSettings } from '@/domains/settings/presentation/components/EmailSettings';

const token = 'a'.repeat(64);
const signed = 'YUBiLmNvbQ.' + 's'.repeat(43);

function capture(data: unknown) {
  const requests: Request[] = [];
  vi.stubGlobal('fetch', async (request: Request) => {
    requests.push(request.clone());
    return Response.json({ success: true, data });
  });
  return requests;
}

afterEach(() => vi.unstubAllGlobals());

describe('Email actions', () => {
  it('submits password reset, newsletter confirmation and unsubscribe tokens only in POST bodies', async () => {
    const requests = capture({ message: 'Updated' });
    await authApi.resetPassword(token, 'example-password');
    await newsletterApi.confirm(token);
    await newsletterApi.unsubscribeByToken(signed);

    expect(requests.map((request) => new URL(request.url).pathname)).toEqual([
      '/api/v1/auth/reset-password',
      '/api/v1/newsletter/confirm',
      '/api/v1/newsletter/unsubscribe-by-token',
    ]);
    for (const request of requests) {
      expect(request.method).toBe('POST');
      expect(new URL(request.url).search).toBe('');
    }
    expect(await Promise.all(requests.map((r) => r.json()))).toEqual([
      { token, password: 'example-password' },
      { token },
      { token: signed },
    ]);
  });

  it.each([
    [`/newsletter/confirm#${token}`, 'Confirm subscription'],
    [`/newsletter/unsubscribe#${signed}`, 'Unsubscribe'],
    ['/newsletter/confirm#bad', 'Incomplete email link'],
    ['/newsletter/unsubscribe', 'Incomplete email link'],
  ])('renders a safe landing page for %s', (route, expected) => {
    const requests = capture({});
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={[route]}>
          <NewsletterActionPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(html).toContain(expected);
    expect(html).not.toContain(token);
    expect(html).not.toContain(signed);
    expect(requests).toHaveLength(0);
  });

  it('keeps mail status read-only for staff without write permission', () => {
    const client = new QueryClient();
    client.setQueryData(queryKeys.settings.mail(), {
      configured: true,
      from: 'team@example.com',
      adminConfigured: true,
      replyToConfigured: false,
      webhookConfigured: false,
    });
    const render = (canWrite: boolean) =>
      renderToStaticMarkup(
        <QueryClientProvider client={client}>
          <EmailSettings canWrite={canWrite} />
        </QueryClientProvider>,
      );
    expect(render(false)).toContain('team@example.com');
    expect(render(false)).not.toContain('Send simulator test');
    expect(render(true)).toContain('Send simulator test');
    expect(render(true)).toContain('delivered@resend.dev');
    expect(render(true)).not.toContain('<input');
  });

  it('uses the protected simulator endpoint without supplying recipient or credentials', async () => {
    const requests = capture({ id: 'provider-id' });
    await expect(settingsApi.testMail()).resolves.toEqual({ id: 'provider-id' });
    expect(requests[0].url).toMatch(/admin\/mail\/test$/);
    expect(requests[0].method).toBe('POST');
    expect(await requests[0].text()).toBe('');
  });

  it('preserves a queued email count from the admin broadcast endpoint', async () => {
    const requests = capture({ queued: 2 });
    const body = { type: 'email', channel: 'email', body: 'Update' };
    await expect(notificationsApi.broadcast(body)).resolves.toEqual({ queued: 2 });
    expect(requests[0].url).toMatch(/admin\/notifications\/broadcast$/);
    expect(await requests[0].json()).toEqual(body);
  });
});
