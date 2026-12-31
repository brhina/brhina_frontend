import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { CaseStudyCard } from '../components/CaseStudyCard';
import { CaseStudiesPage } from '../pages/CaseStudiesPage';
import { CaseStudyPage } from '../pages/CaseStudyPage';
import { CaseStudyStatus } from '../../domain/enums/case-study-status.enum';
import type { CaseStudyEntity } from '../../domain/entities/case-study.entity';

describe('CaseStudyCard', () => {
  const mockStudy: CaseStudyEntity = {
    id: 'cs_1',
    title: 'Instant-Settlement Core Banking Engine',
    slug: 'instant-settlement-core-banking',
    client: 'PaySwift Financial',
    clientIndustry: 'FinTech',
    clientSize: 'Series B',
    summary: 'Architected high-throughput transactional ledger.',
    challenge: 'Transaction timeouts during pay-day spikes.',
    approach: 'Event-driven partitioning.',
    solution: 'Redis & Mongo sessions.',
    results: 'Throughput increased by 350%.',
    coverImage: 'https://images.unsplash.com/cover.jpg',
    images: [],
    technologies: ['TypeScript', 'Redis', 'Docker'],
    servicesUsed: ['Custom Software'],
    downloadable: true,
    pdfUrl: 'https://downloads.veyroo.tech/study.pdf',
    isFeatured: true,
    status: CaseStudyStatus.PUBLISHED,
    metrics: [
      { label: 'Throughput', value: '12,000 TPS' },
    ],
  };

  it('renders title, client name, industry, and metrics preview', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <CaseStudyCard study={mockStudy} />
      </MemoryRouter>,
    );

    expect(html).toContain('Instant-Settlement Core Banking Engine');
    expect(html).toContain('PaySwift Financial');
    expect(html).toContain('FinTech');
    expect(html).toContain('12,000 TPS');
    expect(html).toContain('PDF');
  });

  it('renders read deep dive link', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <CaseStudyCard study={mockStudy} />
      </MemoryRouter>,
    );

    expect(html).toContain('Read Deep Dive');
    expect(html).toContain('/case-studies/instant-settlement-core-banking');
  });

  it('omits duration/timeline tags on CaseStudiesPage and CaseStudyPage', () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const studyWithDuration: CaseStudyEntity = { ...mockStudy, duration: '12 weeks' };
    client.setQueryData(queryKeys.caseStudies.list(), { caseStudies: [studyWithDuration], total: 1 });
    client.setQueryData(queryKeys.caseStudies.detail(studyWithDuration.slug), studyWithDuration);

    const listHtml = renderToStaticMarkup(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={['/case-studies']}>
          <CaseStudiesPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(listHtml).not.toContain('12 weeks');

    const detailHtml = renderToStaticMarkup(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[`/case-studies/${studyWithDuration.slug}`]}>
          <Routes>
            <Route path="/case-studies/:slug" element={<CaseStudyPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(detailHtml).not.toContain('12 weeks');
  });
});
