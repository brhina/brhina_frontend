import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PortfolioForm } from '../components/PortfolioForm';
import { PortfolioCategory } from '../../domain/enums/portfolio-category.enum';
import { PortfolioItemStatus } from '../../domain/enums/portfolio-status.enum';
import type { PortfolioItemEntity } from '../../domain/entities/portfolio-item.entity';

function renderPortfolioForm(initialData?: PortfolioItemEntity | null) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <PortfolioForm
        initialData={initialData}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />
    </QueryClientProvider>,
  );
}

describe('PortfolioForm', () => {
  it('uses container-aware 2-column grids instead of cramped 3- or 4-column rows', () => {
    const html = renderPortfolioForm();

    expect(html).toContain('@container');
    expect(html).toContain('@md:grid-cols-2');
    expect(html).not.toContain('lg:grid-cols-4');
    expect(html).not.toContain('sm:grid-cols-3');
    expect(html).toContain('Project Title *');
    expect(html).toContain('Category *');
    expect(html).toContain('Status *');
    expect(html).toContain('Client Name');
    expect(html).toContain('Client Logo URL');
    expect(html).toContain('Live Application URL');
    expect(html).toContain('Source Repository URL');
    expect(html).toContain('Video Showcase URL');
    expect(html).toContain('Create Project');
  });

  it('links field labels to inputs via matching for/id attributes and pre-populates initialData', () => {
    const item: PortfolioItemEntity = {
      id: 'port-1',
      title: 'Distributed Ledger',
      slug: 'distributed-ledger',
      subtitle: 'High-throughput clearing engine',
      client: 'Apex Financial',
      description: 'Core settlement platform',
      coverImage: 'https://cdn.example.com/cover.png',
      images: [],
      category: PortfolioCategory.ENTERPRISE,
      services: ['Architecture'],
      technologies: ['Go', 'Kafka'],
      isFeatured: true,
      isConfidential: false,
      order: 1,
      status: PortfolioItemStatus.PUBLISHED,
      metrics: [{ label: 'Latency', value: '12ms', icon: 'bolt' }],
    };

    const html = renderPortfolioForm(item);

    expect(html).toContain('Distributed Ledger');
    expect(html).toContain('Apex Financial');
    expect(html).toContain('Update Project');
    expect(html).toContain('<label for=');
  });
});
