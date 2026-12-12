import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PrivacyPolicyPage } from '../presentation/pages/PrivacyPolicyPage';
import { TermsOfServicePage } from '../presentation/pages/TermsOfServicePage';
import { CookiePolicyPage } from '../presentation/pages/CookiePolicyPage';
import { SecurityPolicyPage } from '../presentation/pages/SecurityPolicyPage';
import { CookieConsentBanner } from '../presentation/components/CookieConsentBanner';
import { PrivacyNotice } from '../presentation/components/PrivacyNotice';
import { consentStore } from '@/core/consent/consent.store';
import { analyticsTracker } from '@/core/analytics/tracker';
import { PUBLIC_SETTINGS_FIXTURE, seedPublicSettings } from '@/test/settings.fixture';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { ContactPage } from '@/domains/contact/presentation/pages/ContactPage';
import { selectContact, selectLegal } from '@/domains/settings/application/use-cases/settings.selectors';

describe('Legal & Privacy Compliance Domain', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          gcTime: 0,
        },
      },
    });
    consentStore.getState().resetConsent();
    consentStore.getState().closePreferences();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const renderWithProviders = (node: React.ReactNode) =>
    renderToStaticMarkup(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>{node}</MemoryRouter>
      </QueryClientProvider>,
    );

  it.each([
    ['Contact', ContactPage],
    ['Privacy', PrivacyPolicyPage],
    ['Terms', TermsOfServicePage],
    ['Cookies', CookiePolicyPage],
    ['Security', SecurityPolicyPage],
  ] as const)('uses the public inbox for all %s email links', (_, Page) => {
    seedPublicSettings(queryClient);
    const html = renderWithProviders(<Page />);
    const links = [...html.matchAll(/href="mailto:([^"?]+)[^"]*"/g)];

    expect(links.length).toBeGreaterThan(0);
    expect(links.every(([, address]) => address === 'hello@veyrootech.com')).toBe(true);
    expect(html).toContain('>hello@veyrootech.com</a>');
  });

  it('uses the company inbox for missing settings while allowing explicit contact overrides', () => {
    expect(selectContact({}).supportEmail).toBe('hello@veyrootech.com');
    expect(selectLegal({})).toMatchObject({
      privacyEmail: 'hello@veyrootech.com',
      legalEmail: 'hello@veyrootech.com',
      securityEmail: 'hello@veyrootech.com',
    });

    const settings = { 'company.email': 'team@example.com', 'legal.privacyEmail': 'rights@example.com' };
    expect(selectContact(settings).supportEmail).toBe('team@example.com');
    expect(selectLegal(settings)).toMatchObject({
      privacyEmail: 'rights@example.com',
      legalEmail: 'team@example.com',
      securityEmail: 'team@example.com',
    });
  });

  it('renders PrivacyPolicyPage from legal CMS settings', () => {
    seedPublicSettings(queryClient);
    const html = renderWithProviders(<PrivacyPolicyPage />);

    expect(html).toContain('Privacy Policy');
    expect(html).toContain('Veyroo Tech');
    expect(html).toContain('mailto:hello@veyrootech.com?subject=Privacy%20Rights%20Request');
    expect(html).toContain('Data Protection Officer (DPO)');
    expect(html).toContain('Personal Data We Collect');
  });

  it('renders TermsOfServicePage with entity and cross-links', () => {
    seedPublicSettings(queryClient);
    const html = renderWithProviders(<TermsOfServicePage />);

    expect(html).toContain('Terms of Service');
    expect(html).toContain('Acceptance of Terms');
    expect(html).toContain('/privacy-policy');
  });

  it('renders CookiePolicyPage and updates consent state cleanly', () => {
    seedPublicSettings(queryClient);
    const initialHtml = renderWithProviders(<CookiePolicyPage />);
    expect(initialHtml).toContain('Current Telemetry Status: Essential Only');
    expect(initialHtml).toContain('Strictly Necessary');

    consentStore.getState().acceptAll();
    expect(consentStore.getState().analytics).toBe(true);
    expect(consentStore.getState().hasResponded).toBe(true);

    consentStore.getState().rejectOptional();
    expect(consentStore.getState().analytics).toBe(false);
    expect(consentStore.getState().hasResponded).toBe(true);

    consentStore.getState().openPreferences();
    expect(consentStore.getState().preferencesModalOpen).toBe(true);

    consentStore.getState().savePreferences({ analytics: true });
    expect(consentStore.getState().analytics).toBe(true);
    expect(consentStore.getState().preferencesModalOpen).toBe(false);
  });

  it('renders SecurityPolicyPage with responsible disclosure metadata', () => {
    seedPublicSettings(queryClient);
    const html = renderWithProviders(<SecurityPolicyPage />);

    expect(html).toContain('mailto:hello@veyrootech.com?subject=Security%20Vulnerability%20Report');
    expect(html).toContain('/.well-known/security.txt');
    expect(html).toContain('Responsible Vulnerability Disclosure');
  });

  it('renders CookieConsentBanner when enabled and omits banner when disabled in settings', () => {
    seedPublicSettings(queryClient);
    const enabledHtml = renderWithProviders(<CookieConsentBanner />);
    expect(enabledHtml).toContain('Privacy &amp; Telemetry Preferences');
    expect(enabledHtml).toContain('Customize');
    expect(enabledHtml).toContain('Essential Only');
    expect(enabledHtml).toContain('Accept All');
    expect(enabledHtml).not.toContain('<svg');

    queryClient.setQueryData(queryKeys.settings.public(), {
      ...PUBLIC_SETTINGS_FIXTURE,
      'legal.cookieConsentEnabled': false,
    });
    const disabledHtml = renderWithProviders(<CookieConsentBanner />);
    expect(disabledHtml).toBe('');
  });

  it('renders PrivacyNotice in inline and checkbox modes', () => {
    const inlineHtml = renderWithProviders(
      <PrivacyNotice purpose="responding to your inquiry" />,
    );
    expect(inlineHtml).toContain('responding to your inquiry');
    expect(inlineHtml).toContain('/privacy-policy');

    const consentHtml = renderWithProviders(
      <PrivacyNotice
        requireConsent
        checked={false}
        onConsentChange={() => undefined}
        purpose="processing your submission"
      />,
    );
    expect(consentHtml).toContain('/terms-of-service');
    expect(consentHtml).toContain('type="checkbox"');
  });

  it('gates analyticsTracker network dispatch behind explicit analytics consent', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);

    await analyticsTracker.trackPageView('/services');
    expect(fetchMock).not.toHaveBeenCalled();

    consentStore.getState().acceptAll();
    await analyticsTracker.trackPageView('/services');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain('/analytics/track');
    expect(init?.method).toBe('POST');
    const body = JSON.parse(String(init?.body));
    expect(body.type).toBe('page_view');
    expect(body.page).toBe('/services');
  });
});
