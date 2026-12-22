import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NotFoundError } from '@/core/errors/AppError';
import { useAuthStore } from '@/core/auth/auth.store';
import { isFallbackId, withFallback } from '../fallback.utils';
import {
  FALLBACK_SERVICES,
  filterFallbackServices,
  findFallbackServiceBySlug,
} from '@/domains/services/domain/services.fallback';
import {
  FALLBACK_PRODUCTS,
  filterFallbackProducts,
  findFallbackProductBySlug,
} from '@/domains/products/domain/products.fallback';
import {
  FALLBACK_CASE_STUDIES,
  filterFallbackCaseStudies,
  findFallbackCaseStudyBySlug,
} from '@/domains/case-studies/domain/case-studies.fallback';
import {
  FALLBACK_TESTIMONIALS,
  filterFallbackTestimonials,
} from '@/domains/testimonials/domain/testimonials.fallback';
import {
  FALLBACK_CONSULTATIONS,
  filterFallbackConsultations,
  findFallbackConsultationById,
  consultationMatchesServiceSlug,
} from '@/domains/consultations/domain/consultations.fallback';
import { ServicesPage } from '@/domains/services/presentation/pages/ServicesPage';
import { ServiceDetailPage } from '@/domains/services/presentation/pages/ServiceDetailPage';
import { ProductsPage } from '@/domains/products/presentation/pages/ProductsPage';
import { ProductDetailPage } from '@/domains/products/presentation/pages/ProductDetailPage';
import { CaseStudiesPage } from '@/domains/case-studies/presentation/pages/CaseStudiesPage';
import { CaseStudyPage } from '@/domains/case-studies/presentation/pages/CaseStudyPage';
import { TestimonialsPage } from '@/domains/testimonials/presentation/pages/TestimonialsPage';
import { ConsultationsPage } from '@/domains/consultations/presentation/pages/ConsultationsPage';
import { ConsultationDetailPage } from '@/domains/consultations/presentation/pages/ConsultationDetailPage';
import { AboutPage } from '@/pages/AboutPage';

function renderWithEmptyQueryClient(element: React.ReactElement, path = '/') {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
    },
  });
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>{element}</MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Seeded frontend mock fallbacks', () => {
  beforeEach(() => {
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  });

  it('contains exact seeded counts without price, tech/keyword tags, or consultation dates', () => {
    expect(FALLBACK_SERVICES).toHaveLength(11);
    for (const service of FALLBACK_SERVICES) {
      expect(isFallbackId(service.id)).toBe(true);
      expect(service.startingPrice).toBeUndefined();
      expect(service.pricingModel).toBeUndefined();
      expect(service.technologies).toEqual([]);
      expect(service.seo?.keywords).toBeUndefined();
    }
    expect(findFallbackServiceBySlug('cloud-architecture-devops')?.name).toBe(
      'Cloud Hosting and Backup Setup',
    );
    expect(filterFallbackServices({ category: 'training' }).services).toHaveLength(3);

    expect(FALLBACK_PRODUCTS).toHaveLength(6);
    for (const product of FALLBACK_PRODUCTS) {
      expect(isFallbackId(product.id)).toBe(true);
      expect(product.pricingUrl).toBeUndefined();
      expect(product.techStack).toEqual([]);
      expect(product.seo?.keywords).toBeUndefined();
    }
    expect(findFallbackProductBySlug('cadence')?.name).toBe('Cadence');
    expect(filterFallbackProducts({ isFeatured: true }).products).toHaveLength(4);

    expect(FALLBACK_CASE_STUDIES).toHaveLength(4);
    for (const study of FALLBACK_CASE_STUDIES) {
      expect(isFallbackId(study.id)).toBe(true);
      expect(study.technologies).toEqual([]);
      expect(study.seo?.keywords).toBeUndefined();
    }
    expect(
      findFallbackCaseStudyBySlug('cadence-multi-tenant-okr-project-management')?.client,
    ).toBe('Veyroo Product Suite');
    expect(filterFallbackCaseStudies({ industry: 'proptech' }).items).toHaveLength(1);

    expect(FALLBACK_TESTIMONIALS).toHaveLength(4);
    expect(filterFallbackTestimonials({ search: 'PaySwift' })).toHaveLength(1);

    expect(FALLBACK_CONSULTATIONS).toHaveLength(7);
    expect(filterFallbackConsultations({ type: 'consultation' }).items).toHaveLength(4);
    expect(filterFallbackConsultations({ type: 'training' }).items).toHaveLength(3);
    for (const offering of FALLBACK_CONSULTATIONS) {
      expect(isFallbackId(offering.id)).toBe(true);
      expect(offering.preferredDate).toBeUndefined();
      expect(offering.budget).toBeUndefined();
      expect(offering.notes).toBeUndefined();
      expect(offering.meetingLink).toBeUndefined();
      expect(offering.serviceInterest).toEqual([]);
    }
    const cloudConsult = findFallbackConsultationById('fallback-consult-cloud-architecture');
    expect(cloudConsult).toBeDefined();
    expect(consultationMatchesServiceSlug(cloudConsult!, 'cloud-architecture-devops')).toBe(
      true,
    );
  });

  it('recovers with fallback on network/timeout errors while rethrowing 404s and aborts', async () => {
    const liveData = { ok: true };
    await expect(withFallback(async () => liveData, { ok: false })).resolves.toEqual(
      liveData,
    );

    const fallback = { ok: false };
    await expect(
      withFallback(async () => {
        throw new Error('Request timed out');
      }, fallback),
    ).resolves.toEqual(fallback);

    await expect(
      withFallback(async () => {
        throw new NotFoundError('Missing');
      }, fallback),
    ).rejects.toBeInstanceOf(NotFoundError);

    const controller = new AbortController();
    controller.abort();
    const abortErr = new DOMException('Aborted', 'AbortError');
    await expect(
      withFallback(
        vi.fn(async () => {
          throw abortErr;
        }),
        fallback,
        controller.signal,
      ),
    ).rejects.toThrow();

    await expect(
      withFallback(async () => {
        throw new Error('Network failed');
      }, undefined),
    ).rejects.toThrow('Network failed');
  });

  it('renders public Services, Products, Case Studies, Testimonials, Consultations, and About pages immediately without prices, tech tags, or consultation dates', () => {
    const servicesHtml = renderWithEmptyQueryClient(<ServicesPage />, '/services');
    expect(servicesHtml).toContain('Cloud Hosting and Backup Setup');
    expect(servicesHtml).toContain('Team Training on Building AI Assistants');
    expect(servicesHtml).not.toContain('$8,500');
    expect(servicesHtml).not.toContain('Ask for a quote');
    expect(servicesHtml).not.toContain('How you pay');

    const serviceDetailHtml = renderWithEmptyQueryClient(
      <Routes>
        <Route path="/services/:slug" element={<ServiceDetailPage />} />
      </Routes>,
      '/services/cloud-architecture-devops',
    );
    expect(serviceDetailHtml).toContain('Cloud Hosting and Backup Setup');
    expect(serviceDetailHtml).not.toContain('$8,500');
    expect(serviceDetailHtml).not.toContain('Starting price');
    expect(serviceDetailHtml).not.toContain('Technical details for your team');
    expect(serviceDetailHtml).not.toContain('Kubernetes');

    const productsHtml = renderWithEmptyQueryClient(<ProductsPage />, '/products');
    expect(productsHtml).toContain('Cadence');
    expect(productsHtml).toContain('EstatePilot AI');
    expect(productsHtml).not.toContain('License &amp; Distribution');
    expect(productsHtml).not.toContain('TypeScript 6');
    expect(productsHtml).not.toContain('Tailwind CSS');

    const productDetailHtml = renderWithEmptyQueryClient(
      <Routes>
        <Route path="/products/:slug" element={<ProductDetailPage />} />
      </Routes>,
      '/products/cadence',
    );
    expect(productDetailHtml).toContain('Cadence');
    expect(productDetailHtml).not.toContain('Architecture &amp; Core Dependencies');
    expect(productDetailHtml).not.toContain('View Commercial Pricing');

    const studiesHtml = renderWithEmptyQueryClient(<CaseStudiesPage />, '/case-studies');
    expect(studiesHtml).toContain('EstatePilot AI');
    expect(studiesHtml).not.toContain('NestJS 11');

    const studyDetailHtml = renderWithEmptyQueryClient(
      <Routes>
        <Route path="/case-studies/:slug" element={<CaseStudyPage />} />
      </Routes>,
      '/case-studies/estatepilot-ai-real-estate-operations',
    );
    expect(studyDetailHtml).toContain('EstatePilot AI');
    expect(studyDetailHtml).not.toContain('Technologies &amp; Distributed Stack');

    const testimonialsHtml = renderWithEmptyQueryClient(
      <TestimonialsPage />,
      '/testimonials',
    );
    expect(testimonialsHtml).toContain('David Sterling');
    expect(testimonialsHtml).toContain('Amanda Thorne');

    const consultationsHtml = renderWithEmptyQueryClient(
      <ConsultationsPage />,
      '/consultations',
    );
    expect(consultationsHtml).toContain('Cloud &amp; Fleet Telematics Architecture Discovery');
    expect(consultationsHtml).toContain('Team Training on Linking Business Systems');
    expect(consultationsHtml).not.toContain('Oct 18, 2026');
    expect(consultationsHtml).not.toContain('Flexible Schedule');

    const consultationDetailHtml = renderWithEmptyQueryClient(
      <Routes>
        <Route path="/consultations/:id" element={<ConsultationDetailPage />} />
      </Routes>,
      '/consultations/fallback-consult-cloud-architecture',
    );
    expect(consultationDetailHtml).toContain('Cloud &amp; Fleet Telematics Architecture Discovery');
    expect(consultationDetailHtml).not.toContain('Oct 18, 2026');
    expect(consultationDetailHtml).not.toContain('Focus Areas');

    const aboutHtml = renderWithEmptyQueryClient(<AboutPage />, '/about');
    expect(aboutHtml).toContain('We love solving everyday problems.');
    expect(aboutHtml).toContain('Ethiopia');
  });
});
