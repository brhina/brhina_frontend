import { describe, it, expect, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { HomePage } from '../HomePage';
import { seedPublicSettings } from '@/test/settings.fixture';

describe('HomePage', () => {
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

    seedPublicSettings(queryClient);

    queryClient.setQueryData(['testimonials', 'featured'], [
      {
        id: 'home-t1',
        author: 'Sarah Connor',
        role: 'VP of Platform Engineering',
        company: 'Apex Distributed Systems',
        content:
          'Veyroo Tech redesigned our core high-concurrency event bus, bringing p99 latency down from 420ms to 28ms while cutting cluster infrastructure costs by 45%.',
        rating: 5,
        isFeatured: true,
        isVerified: true,
        status: 'approved',
        order: 1,
      },
      {
        id: 'home-t2',
        author: 'Marcus Vance',
        role: 'Chief Technology Officer',
        company: 'FinScale Global',
        content: 'The engineering rigor and architectural precision they brought was exceptional.',
        rating: 5,
        isFeatured: true,
        isVerified: true,
        status: 'approved',
        order: 2,
      },
    ]);
  });

  const renderHome = () => {
    return renderToStaticMarkup(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </QueryClientProvider>
    );
  };

  it('links the hero to services and follows it with the delivery process', () => {
    const html = renderHome();

    expect(html).toContain('Cadence');
    expect(html).toContain('href="/services"');
    expect(html).not.toContain('4 - 8 weeks');
    expect(html).toContain('Web &amp; Mobile');
    expect(html).toContain('Clear Plan');
    expect(html).toContain('Real Previews');
    expect(html).toContain('Team Training');
    expect(html).toContain('From the first conversation to launch');
    expect(html).not.toMatch(/href="\/(?:solutions|portfolio)/);
    expect(queryClient.getQueryCache().findAll({ queryKey: ['solutions'] })).toHaveLength(0);
    expect(queryClient.getQueryCache().findAll({ queryKey: ['portfolio'] })).toHaveLength(0);
    expect(html).toContain('Websites, apps and business software');
  });

  it('renders the static hero headline when live latest-updates queries resolve empty', () => {
    const featured = { limit: 5, isFeatured: true, sortBy: 'updatedAt', sortOrder: 'desc' };
    queryClient.setQueryData(['blog', 'public', { limit: 5 }], { posts: [], total: 0, page: 1, limit: 5, totalPages: 1 });
    queryClient.setQueryData(['consultations', 'public', { limit: 5 }], { items: [], total: 0, page: 1, limit: 5, totalPages: 1 });
    queryClient.setQueryData(queryKeys.products.list(featured), { products: [], total: 0, page: 1, limit: 5, totalPages: 1 });
    queryClient.setQueryData(queryKeys.services.list(featured), { services: [], total: 0, page: 1, limit: 5, totalPages: 1 });

    const html = renderHome();
    expect(html).toContain('Make everyday work easier');
  });

  it('renders hero section with full-width horizontal latest updates feed from blogs, consultations, products, and services', () => {
    queryClient.setQueryData(['blog', 'public', { limit: 5 }], {
      posts: [
        {
          id: 'blog-post-1',
          title: 'Quantum-Resistant Distributed Ciphers in High-Throughput Pipelines',
          slug: 'quantum-resistant-ciphers',
          coverImage: '/images/blog/quantum-ciphers.png',
          status: 'published',
          publishedAt: '2026-10-19T08:00:00.000Z',
        },
      ],
      total: 1,
      page: 1,
      limit: 5,
      totalPages: 1,
    });

    const html = renderHome();

    expect(html).toContain('Veyroo Tech');
    expect(html).toContain('Websites, apps and business software');
    expect(html).toContain('Discuss your project');
    expect(html).toContain('See what we build');

    // Full-width horizontal latest updates feed with dynamic post and background image
    expect(html).toContain('Latest engineering dispatches and system updates');
    expect(html).toContain('Quantum-Resistant Distributed Ciphers in High-Throughput Pipelines');
    expect(html).toContain('/images/blog/quantum-ciphers.png');
    expect(html).not.toContain('Previous update');
    expect(html).not.toContain('Next update');
    expect(html).not.toContain('Horizontal Dispatch Rail');

    // Hero update image is borderless and displays only the title without extra tags/KPI descriptions
    expect(html).not.toContain('Engineering Blog');
    expect(html).not.toContain('DISPATCH');
    expect(html).not.toContain('RESPONSE SLA');
    expect(html).not.toContain('updates.veyroo.tech');

    // Sections align with breadcrumb container width (max-w-7xl lg:px-8)
    expect(html).toContain('max-w-7xl');
    expect(html).not.toContain('max-w-[1440px]');
  });

  it('renders single testimonial carousel in full width with horizontal controls on the home page', () => {
    const html = renderHome();

    // Section title & badge
    expect(html).toContain('Client stories');
    expect(html).toContain('What our clients say');

    // First slide author and company in full-width single carousel
    expect(html).toContain('Sarah Connor');
    expect(html).toContain('Apex Distributed Systems');

    // Controls for horizontal navigation / one-by-one slide changing
    expect(html).toContain('Previous Testimonial');
    expect(html).toContain('Next Testimonial');
    expect(html).toContain('Go to slide 1');

    // Link to all client endorsements
    expect(html).toContain('Read client stories');
    expect(html).toContain('/testimonials');
    expect(html).not.toContain('Inline Editing Mode Active');
  });

  it('does not render static fallback testimonials when client stories are loading or empty', () => {
    queryClient.removeQueries({ queryKey: ['testimonials'] });
    const loadingHtml = renderHome();

    expect(loadingHtml).toContain('What our clients say');
    expect(loadingHtml).toContain('Loading client endorsements...');
    expect(loadingHtml).not.toContain('David Sterling');
    expect(loadingHtml).not.toContain('Amanda Thorne');

    queryClient.setQueryData(['testimonials', 'featured'], []);
    queryClient.setQueryData(['testimonials', 'public', {}], []);
    const emptyHtml = renderHome();

    expect(emptyHtml).toContain('What our clients say');
    expect(emptyHtml).toContain('Client endorsements and partner reviews will appear here once published.');
    expect(emptyHtml).not.toContain('David Sterling');
  });

  it('renders delivery process framework section with steps for public visitors', () => {
    const html = renderHome();

    expect(html).toContain('From the first conversation to launch');
    expect(html).toContain('Working with us');
    expect(html).toContain('Show us the problem');
    expect(html).toContain('Agree on a plan');
    expect(html).toContain('Try it as we build');
    expect(html).toContain('Launch with your team');
  });

  it('renders newsletter subscription section for public visitors', () => {
    const html = renderHome();

    expect(html).toContain('Veyroo Tech newsletter');
    expect(html).toContain('Practical ideas for your business');
    expect(html).toContain('Unsubscribe anytime.');
    expect(html).not.toMatch(/12,000|weekly architectural|engineering leaders/i);
    expect(html).toContain('Subscribe');
    expect(html).toContain('you@example.com');
  });
});
