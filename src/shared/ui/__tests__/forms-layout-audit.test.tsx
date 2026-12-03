import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CaseStudyForm } from '@/domains/case-studies/presentation/components/CaseStudyForm';
import { ProductForm } from '@/domains/products/presentation/components/ProductForm';
import { ServiceForm } from '@/domains/services/presentation/components/ServiceForm';
import { SolutionForm } from '@/domains/solutions/presentation/components/SolutionForm';
import { TestimonialForm } from '@/domains/testimonials/presentation/components/TestimonialForm';
import { JobPostingForm } from '@/domains/careers/presentation/components/JobPostingForm';
import { JobApplicationForm } from '@/domains/applications/presentation/components/JobApplicationForm';
import { ContactForm } from '@/domains/contact/presentation/components/ContactForm';
import { LeadForm } from '@/domains/leads/presentation/components/LeadForm';
import { UserForm } from '@/domains/users/presentation/components/UserForm';
import { CreateSettingForm } from '@/domains/settings/presentation/components/CreateSettingForm';
import { NewsletterSignupForm } from '@/domains/newsletter/presentation/components/NewsletterSignupForm';
import { ConsultationForm } from '@/domains/consultations/presentation/components/ConsultationForm';
import { ConsultationBookingForm } from '@/domains/consultations/presentation/components/ConsultationBookingForm';
import { BlogPostForm } from '@/domains/blog/presentation/components/BlogPostForm';
import { SeoMetaForm } from '@/domains/blog/presentation/components/SeoMetaForm';

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('All Forms Responsive Layout Audit', () => {
  const forms: Array<{ name: string; render: () => string; expectTwoCol?: boolean }> = [
    {
      name: 'CaseStudyForm',
      render: () => renderWithProviders(<CaseStudyForm onSubmit={vi.fn()} onCancel={vi.fn()} />),
      expectTwoCol: true,
    },
    {
      name: 'ProductForm',
      render: () => renderWithProviders(<ProductForm onSubmit={vi.fn()} onCancel={vi.fn()} />),
      expectTwoCol: true,
    },
    {
      name: 'ServiceForm',
      render: () => renderWithProviders(<ServiceForm onSubmit={vi.fn()} onCancel={vi.fn()} />),
      expectTwoCol: true,
    },
    {
      name: 'SolutionForm',
      render: () => renderWithProviders(<SolutionForm onSubmit={vi.fn()} onCancel={vi.fn()} />),
      expectTwoCol: true,
    },
    {
      name: 'TestimonialForm (Admin)',
      render: () =>
        renderWithProviders(<TestimonialForm onSubmit={vi.fn()} onCancel={vi.fn()} isAdminMode />),
      expectTwoCol: true,
    },
    {
      name: 'JobPostingForm',
      render: () => renderWithProviders(<JobPostingForm onSuccess={vi.fn()} onCancel={vi.fn()} />),
      expectTwoCol: true,
    },
    {
      name: 'JobApplicationForm',
      render: () => renderWithProviders(<JobApplicationForm jobId="job-1" jobTitle="Engineer" />),
      expectTwoCol: true,
    },
    {
      name: 'ContactForm',
      render: () => renderWithProviders(<ContactForm />),
      expectTwoCol: true,
    },
    {
      name: 'LeadForm',
      render: () => renderWithProviders(<LeadForm />),
      expectTwoCol: true,
    },
    {
      name: 'UserForm',
      render: () => renderWithProviders(<UserForm onSuccess={vi.fn()} onCancel={vi.fn()} />),
      expectTwoCol: true,
    },
    {
      name: 'CreateSettingForm',
      render: () => renderWithProviders(<CreateSettingForm onSubmit={vi.fn()} onCancel={vi.fn()} />),
      expectTwoCol: true,
    },
    {
      name: 'NewsletterSignupForm',
      render: () => renderWithProviders(<NewsletterSignupForm />),
      expectTwoCol: true,
    },
    {
      name: 'ConsultationForm',
      render: () =>
        renderWithProviders(<ConsultationForm onSubmit={vi.fn()} onCancel={vi.fn()} />),
      expectTwoCol: true,
    },
    {
      name: 'ConsultationBookingForm',
      render: () => renderWithProviders(<ConsultationBookingForm initialType="training" />),
      expectTwoCol: true,
    },
    {
      name: 'BlogPostForm',
      render: () => renderWithProviders(<BlogPostForm onSubmit={vi.fn()} onCancel={vi.fn()} />),
      expectTwoCol: true,
    },
    {
      name: 'SeoMetaForm',
      render: () => renderWithProviders(<SeoMetaForm onChange={vi.fn()} />),
      expectTwoCol: true,
    },
  ];

  it.each(forms)('$name uses @container layout without 4-column or viewport sm:grid-cols-3 cramping', ({
    render,
    expectTwoCol,
  }) => {
    const html = render();

    expect(html).toContain('@container');
    expect(html).not.toContain('lg:grid-cols-4');
    expect(html).not.toContain('sm:grid-cols-3');
    expect(html).not.toContain('sm:grid-cols-4');

    if (expectTwoCol) {
      expect(html).toContain('@md:grid-cols-2');
    }
  });
});
