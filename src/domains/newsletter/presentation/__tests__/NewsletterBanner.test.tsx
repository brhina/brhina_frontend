import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { BlogSidebar } from '@/domains/blog/presentation/components/BlogSidebar';
import { NewsletterPage } from '../pages/NewsletterPage';
import { NewsletterBanner } from '../components/NewsletterBanner';
import { seedPublicSettings } from '@/test/settings.fixture';

describe('NewsletterBanner', () => {
  it('renders default title and call to action correctly', () => {
    const queryClient = new QueryClient();
    seedPublicSettings(queryClient);
    const html = renderToStaticMarkup(
      <QueryClientProvider client={queryClient}>
        <NewsletterBanner />
      </QueryClientProvider>,
    );

    expect(html).toContain('Practical ideas for your business');
    expect(html).toContain('Veyroo Tech newsletter');
    expect(html).toContain('Unsubscribe anytime.');
    expect(html).not.toMatch(/12,000|weekly architectural|engineering leaders/i);
    expect(html).toContain('Subscribe');
  });

  it('keeps the home banner, blog sidebar and public preferences in sync with the editor', () => {
    const queryClient = new QueryClient();
    seedPublicSettings(queryClient, {
      'newsletter.badge': 'News from our team',
      'newsletter.title': 'New project ideas',
      'newsletter.description': 'Learn how to take bookings online.',
    });
    queryClient.setQueryData(['blog', 'categories'], [{ id: '1', slug: 'web', name: 'Websites' }]);
    const html = renderToStaticMarkup(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <NewsletterBanner />
          <BlogSidebar />
          <NewsletterPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(html.match(/News from our team/g)).toHaveLength(3);
    expect(html.match(/New project ideas/g)).toHaveLength(2);
    expect(html.match(/Learn how to take bookings online/g)).toHaveLength(3);
    expect(html).toContain('Unsubscribe');
    expect(html).toContain('Subscribe to the newsletter');
    expect(html).toContain('Websites');
    expect(html).not.toMatch(/12,000|weekly|architecture dispatch|post-mortems/i);
  });

  it('renders custom title and subtitle when provided', () => {
    const queryClient = new QueryClient();
    seedPublicSettings(queryClient);
    const html = renderToStaticMarkup(
      <QueryClientProvider client={queryClient}>
        <NewsletterBanner
          title="Custom Architecture Insights"
          subtitle="Specialized deep dives for software architects."
        />
      </QueryClientProvider>,
    );

    expect(html).toContain('Custom Architecture Insights');
    expect(html).toContain('Specialized deep dives for software architects.');
  });
});
