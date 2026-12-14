import { describe, it, expect, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AboutPage } from '../AboutPage';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { seedPublicSettings } from '@/test/settings.fixture';

describe('AboutPage', () => {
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
  });

  const renderAbout = () =>
    renderToStaticMarkup(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <AboutPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

  it('shows the location without a founding date or sample track record', () => {
    seedPublicSettings(queryClient);
    const html = renderAbout();

    expect(html).toContain('About Veyroo Tech');
    expect(html).toContain('We love solving everyday problems.');
    expect(html).toContain('We started Veyroo Tech to give people');
    expect(html).not.toMatch(/founded|November 2026/i);
    expect(html).toContain('Based in</dt>');
    expect(html).toContain('Ethiopia</dd>');
    expect(html.match(/<dt /g)).toHaveLength(1);
    expect(html).not.toMatch(/120\+|99\.99%|40\+|Platform Uptime|Years in Operation|Senior Engineers|Projects Delivered/i);
    expect(html).not.toContain('{{companyName}}');
  });

  it('shows the story, mission and vision with business examples', () => {
    seedPublicSettings(queryClient);
    const html = renderAbout();

    expect(html).toContain('The idea that got us started');
    expect(html).toContain('a shop owner finding an order');
    expect(html).toContain('Our mission');
    expect(html).toContain('building software with the people who use it');
    expect(html).toContain('Our vision');
    expect(html).toContain('a say in how its software works');
  });

  it('answers practical client questions and offers ways to explore and get in touch', () => {
    seedPublicSettings(queryClient);
    const html = renderAbout();

    expect(html).toContain('What it’s like to work with us');
    expect(html.match(/<summary/g)).toHaveLength(4);
    expect(html).toContain('Can I start with just an idea?');
    expect(html).toContain('How will I know what it costs?');
    expect(html).toContain('Can my team try it before launch?');
    expect(html).toContain('What happens when we go live?');
    expect(html).toContain('Talk to us');
    for (const href of ['/services', '/case-studies', '/contact', '/consultations?book=true']) {
      expect(html).toContain(`href="${href}"`);
    }
    expect(html).not.toMatch(/<a [^>]*>\s*<button/);
  });

  it('uses the same story, facts and questions if the settings payload is missing', () => {
    seedPublicSettings(queryClient);
    const html = renderAbout();
    queryClient.setQueryData(queryKeys.settings.public(), {});
    expect(renderAbout()).toBe(html);
  });

  it('respects settings, including a custom company name, facts and questions', () => {
    seedPublicSettings(queryClient, {
      'company.name': 'Test Company',
      'about.banner.title': 'Custom Override Title',
      'about.banner.description': 'About {{companyName}} and our goals',
      'about.story.title': 'Custom Story Title',
      'about.stats': [{ label: 'Office', value: 'Test City' }],
      'about.values.title': 'Common questions',
      'company.values': [{ title: 'Can we meet?', description: 'Please get in touch.' }],
      'about.cta.buttonLabel': 'Start a conversation',
    });
    const html = renderAbout();

    expect(html).toContain('Custom Override Title');
    expect(html).toContain('About Test Company and our goals');
    expect(html).toContain('Custom Story Title');
    expect(html).toContain('Test City');
    expect(html).toContain('Common questions');
    expect(html).toContain('Can we meet?');
    expect(html).toContain('Start a conversation');
    expect(html).not.toContain('Ethiopia');
    expect(html).not.toContain('The idea that got us started');
  });
});
