import { queryKeys } from '@/core/cache/query-keys.factory';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { BreadcrumbTrail } from '../BreadcrumbTrail';

describe('BreadcrumbTrail', () => {
  it('returns null on root path /', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/']}>
        <BreadcrumbTrail />
      </MemoryRouter>
    );

    expect(html).toBe('');
  });

  it('uses the published service name in place of the old URL wording', () => {
    const slug = 'production-genai-llm-workshop';
    const name = 'Team Training on Building AI Assistants';
    const client = new QueryClient();
    client.setQueryData(queryKeys.services.detail(slug), { name });
    const html = renderToStaticMarkup(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[`/services/${slug}`]}>
          <BreadcrumbTrail />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(html).toContain(name);
    expect(html).not.toContain(slug);
  });

  it('renders breadcrumbs for nested paths', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/case-studies/enterprise-cloud']}>
        <BreadcrumbTrail />
      </MemoryRouter>
    );

    expect(html).toContain('Case Studies');
    expect(html).toContain('Enterprise Cloud');
    expect(html).toContain('href="/case-studies"');
  });

  it('formats custom hyphens and known segment dictionary labels properly', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/blog/category/systems-architecture']}>
        <BreadcrumbTrail />
      </MemoryRouter>
    );

    expect(html).toContain('Blog');
    expect(html).toContain('Category');
    expect(html).toContain('Systems Architecture');
  });
});
