import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ConsultationsPage } from '@/domains/consultations/presentation/pages/ConsultationsPage';
import { LeadsPage } from '@/domains/leads/presentation/pages/LeadsPage';
import { ServiceDetailPage } from '../pages/ServiceDetailPage';
import { defaultServiceOptions, serviceOptionsFor } from '../../domain/service-options';
import type { ServiceEntity } from '../../domain/entities/service.entity';

function render(path: string, item: ServiceEntity) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(['service', 'slug', item.slug], item);
  client.setQueryData(['services', 'public', {}], { services: [item] });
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
  it('shows what clients receive and keeps technical details closed until requested', () => {
    const html = render('/services/software-review', item);
    expect(html).toContain('A written review');
    expect(html).toMatch(/<details [^>]*><summary[^>]*>.*Technical details for your team.*Database Optimization.*<\/details>/);
    expect(html).not.toMatch(/<details[^>]*\bopen/);
    expect(html).toContain('Per hour');
    expect(html).toContain('href="/consultations?book=true&amp;service=software-review"');
    expect(html).toContain('href="/leads?service=software-review"');
  });

  it('selects the same service in both the consultation and quote forms', () => {
    const booking = render('/consultations?book=true&service=software-review', item);
    expect(booking).toContain('value="software-review" selected="">Software Review and Advice');
    const quote = render('/leads?service=software-review', item);
    expect(quote).toMatch(/<button[^>]*aria-pressed="true"[^>]*>Software Review and Advice/);
  });

  it('uses the current course title from the catalog when a saved booking link has an older title', () => {
    const course: ServiceEntity = { ...item, category: 'training', name: 'Training for store managers' };
    const html = render('/consultations?book=true&type=training&service=software-review&topic=Old', course);
    expect(html).toContain('Training for store managers');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('Selected');
  });

  it('only falls back to the standard choices while the catalog is unavailable', () => {
    expect(serviceOptionsFor(undefined)).toEqual(defaultServiceOptions);
    expect(serviceOptionsFor([])).toEqual([]);
    expect(serviceOptionsFor([item])).toMatchObject([{ id: item.slug, label: item.name }]);
  });
});
