import { describe, it, expect, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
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

  it('renders hero section and core competencies', () => {
    const html = renderHome();

    expect(html).toContain('High-Impact Engineering');
    expect(html).toContain('Architecture &amp; AI');
    expect(html).toContain('Core Competencies');
    expect(html).toContain('Enterprise Solutions');
    expect(html).toContain('AI &amp; Deep Learning');
  });

  it('renders hero section with full-width horizontal latest updates feed from blogs, portfolio, consultations, products, solutions, and services', () => {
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

    expect(html).toContain('Next-Generation Digital Infrastructure');
    expect(html).toContain('High-Impact Engineering, Architecture &amp; AI');
    expect(html).toContain('Start an Engagement');
    expect(html).toContain('Explore Solutions');

    // Full-width horizontal latest updates feed with dynamic post and background image
    expect(html).toContain('Latest engineering dispatches and system updates');
    expect(html).toContain('Quantum-Resistant Distributed Ciphers in High-Throughput Pipelines');
    expect(html).toContain('/images/blog/quantum-ciphers.png');
    expect(html).not.toContain('Previous update');
    expect(html).not.toContain('Next update');
    expect(html).not.toContain('Horizontal Dispatch Rail');
  });

  it('renders single testimonial carousel in full width with horizontal controls on the home page', () => {
    const html = renderHome();

    // Section title & badge
    expect(html).toContain('Client Endorsements');
    expect(html).toContain('Trusted by High-Velocity Engineering Teams');

    // First slide author and company in full-width single carousel
    expect(html).toContain('Sarah Connor');
    expect(html).toContain('Apex Distributed Systems');

    // Controls for horizontal navigation / one-by-one slide changing
    expect(html).toContain('Previous Testimonial');
    expect(html).toContain('Next Testimonial');
    expect(html).toContain('Go to slide 1');

    // Link to all client endorsements
    expect(html).toContain('View All Client Endorsements');
    expect(html).toContain('/testimonials');
    expect(html).not.toContain('Inline Editing Mode Active');
  });

  it('renders delivery process framework section with steps for public visitors', () => {
    const html = renderHome();

    expect(html).toContain('The Veyroo Delivery Framework');
    expect(html).toContain('Engineering Discipline');
    expect(html).toContain('Architectural Discovery');
    expect(html).toContain('Domain Modeling &amp; Blueprinting');
    expect(html).toContain('Precision Implementation');
    expect(html).toContain('Observability &amp; Global Deployment');
  });

  it('renders newsletter subscription section for public visitors', () => {
    const html = renderHome();

    expect(html).toContain('The Veyroo Architecture Dispatch');
    expect(html).toContain('Stay Ahead of Architectural Shifts');
    expect(html).toContain('Subscribe');
    expect(html).toContain('engineering-lead@company.com');
  });
});
