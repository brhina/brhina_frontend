import { queryKeys } from '@/core/cache/query-keys.factory';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ConsultationsPage } from '@/domains/consultations/presentation/pages/ConsultationsPage';
import { LeadsPage } from '@/domains/leads/presentation/pages/LeadsPage';
import { ServiceDetailPage } from '../pages/ServiceDetailPage';
import { ServicesPage } from '../pages/ServicesPage';
import { ServicePricingBadge } from '../components/ServicePricingBadge';
import { ServiceCard } from '../components/ServiceCard';
import { ServiceTable } from '../components/ServiceTable';
import { serviceOptionsFor } from '../../domain/service-options';
import type { ServiceEntity } from '../../domain/entities/service.entity';

function render(path: string, item: ServiceEntity, emptyConsultations = false) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(queryKeys.services.detail(item.slug), item);
  client.setQueryData(queryKeys.services.list(), { services: [item] });
  if (emptyConsultations) {
    const emptyConsultationsPayload = {
      items: [],
      total: 0,
      page: 1,
      limit: 100,
      totalPages: 1,
    };
    client.setQueryData(
      ['consultations', 'public', { type: undefined, search: undefined }],
      emptyConsultationsPayload,
    );
    client.setQueryData(
      ['consultations', 'public', { limit: 100 }],
      emptyConsultationsPayload,
    );
  }
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/consultations" element={<ConsultationsPage />} />
          <Route path="/leads" element={<LeadsPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const item: ServiceEntity = {
  id: 'svc-1',
  slug: 'software-review',
  category: 'consulting',
  name: 'Software Review and Advice',
  tagline: 'Decide what to fix first.',
  description: 'We review what your staff needs.',
  shortDescription: 'Compare repair with replacement.',
  features: ['A review of your current software'],
  deliverables: ['A written review'],
  technologies: ['Database Optimization'],
  pricingModel: 'hourly',
  startingPrice: 250,
  isFeatured: true,
  status: 'active',
  order: 1,
};

describe('Choosing a service', () => {
  it('hides prices from public cards, keeps draft URLs unpublished, and preserves staff pricing in ServiceTable', () => {
    const draft: ServiceEntity = { ...item, startingPrice: 0, status: 'draft' };
    const cardHtml = renderToStaticMarkup(<MemoryRouter><ServiceCard service={draft} /></MemoryRouter>);
    expect(cardHtml).not.toContain('From $0 per hour');
    expect(cardHtml).not.toContain('Ask for a quote');
    expect(cardHtml).toContain('draft');
    expect(cardHtml).not.toContain('href="/services/software-review"');

    const tableHtml = renderToStaticMarkup(
      <MemoryRouter>
        <ServiceTable services={[draft]} onEdit={() => {}} onDelete={() => {}} />
      </MemoryRouter>,
    );
    expect(tableHtml).toContain('From $0 per hour');
  });

  it('shows what clients receive without exposing pricing blocks or technical tag chips', () => {
    const html = render('/services/software-review', item);
    expect(html).toContain('A written review');
    expect(html).not.toContain('Technical details for your team');
    expect(html).not.toContain('Database Optimization');
    expect(html).not.toContain('Starting price');
    expect(html).not.toContain('Per hour');
    expect(html).toContain('href="/consultations?book=true&amp;service=software-review"');
    expect(html).toContain('href="/leads?service=software-review"');
  });

  it('selects the same service in both the consultation and quote forms', () => {
    const booking = render('/consultations?book=true&service=software-review', item);
    expect(booking).toContain('value="software-review" selected="">Software Review and Advice');
    const quote = render('/leads?service=software-review', item);
    expect(quote).toContain('What would you like help with?');
    expect(quote).toMatch(/<select[^>]*name="serviceInterest"[^>]*>/);
    expect(quote).toContain('<option value="software-review" selected="">Software Review and Advice</option>');
    expect(quote).not.toContain('aria-pressed=');
  });

  it('allows an undecided lead and ignores service links that are no longer available', () => {
    for (const url of ['/leads', '/leads?service=old-service']) {
      const quote = render(url, item);
      expect(quote).toContain('<option value="" selected="">I’m not sure yet</option>');
      expect(quote).toContain('<option value="software-review">Software Review and Advice</option>');
    }
    const empty = render('/leads', { ...item, status: 'inactive' });
    expect(empty).toMatch(/<select[^>]*disabled=""[^>]*>/);
    expect(empty).toContain('No services are currently listed.');
    expect(empty).not.toContain(item.name);
  });

  it('uses the current course title from the catalog when a saved booking link has an older title', () => {
    const course: ServiceEntity = { ...item, category: 'training', name: 'Training for store managers' };
    const html = render('/consultations?book=true&type=training&service=software-review&topic=Old', course, true);
    expect(html).toContain('Training for store managers');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('Selected');
  });

  it('omits prices on public ServiceDetailPage while ServicePricingBadge still formats staff table amounts', () => {
    for (const price of [0, 11.75]) {
      const detail = render('/services/software-review', { ...item, startingPrice: price });
      const badge = renderToStaticMarkup(<ServicePricingBadge startingPrice={price} pricingModel="hourly" />);
      expect(detail).not.toContain(`$${price}`);
      expect(badge).toContain(`From $${price} per hour`);
    }
    expect(render('/services/software-review', { ...item, startingPrice: undefined })).not.toContain('Starting price');
    expect(renderToStaticMarkup(<ServicePricingBadge pricingModel="custom" />)).toContain('Custom quote');
  });

  it('never substitutes sample services for an empty or unavailable catalog', () => {
    expect(serviceOptionsFor(undefined)).toEqual([]);
    expect(serviceOptionsFor([{ ...item, status: 'inactive' }])).toEqual([]);
    expect(serviceOptionsFor([])).toEqual([]);
    expect(serviceOptionsFor([item])).toMatchObject([{ id: item.slug, label: item.name }]);
  });

  it('renders clean cover images on ServicesPage and ServiceDetailPage', () => {
    const detailHtml = render('/services/software-review', {
      ...item,
      coverImage: '/visuals/studio-horizon.jpg',
    });
    expect(detailHtml).toContain('src="/visuals/studio-horizon.jpg"');

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const servicesHtml = renderToStaticMarkup(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={['/services']}>
          <ServicesPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(servicesHtml).toContain('/visuals/ai-pipeline.jpg');
    expect(servicesHtml).toContain('/visuals/platform-architecture.jpg');
    expect(servicesHtml).toContain('dark:hover:bg-carbon-800/80');
  });

  it('omits timeline tags like 1 - 2 weeks on ServicesPage, ServiceDetailPage, and ServiceCard', () => {
    const withTimeline: ServiceEntity = { ...item, estimatedTimeline: '1 - 2 weeks' };
    const detailHtml = render('/services/software-review', withTimeline);
    expect(detailHtml).not.toContain('1 - 2 weeks');
    expect(detailHtml).not.toContain('Estimated time');

    const cardHtml = renderToStaticMarkup(<MemoryRouter><ServiceCard service={withTimeline} /></MemoryRouter>);
    expect(cardHtml).not.toContain('1 - 2 weeks');

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const servicesHtml = renderToStaticMarkup(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={['/services']}>
          <ServicesPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(servicesHtml).not.toContain('1 - 2 weeks');
    expect(servicesHtml).not.toContain('4 - 8 weeks');
    expect(servicesHtml).not.toContain('2 - 3 weeks');
  });
});
