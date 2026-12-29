import { describe, it, expect, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ApplicationsPage } from '../pages/ApplicationsPage';
import { useAuthStore } from '@/core/auth/auth.store';

function renderApplicationsPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  queryClient.setQueryData(
    ['applications', { status: undefined, jobId: undefined, search: undefined }],
    { items: [], total: 0, page: 1, limit: 20, totalPages: 0 },
  );

  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/applications']}>
        <ApplicationsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ApplicationsPage', () => {
  beforeEach(() => {
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  });

  it('renders a simple candidate status lookup layout for public visitors', () => {
    const html = renderApplicationsPage();

    expect(html).toContain('max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8');
    expect(html).toContain('Check your application status');
    expect(html).toContain('How our hiring process works');
    expect(html).toContain('Look up your submission');
    expect(html).toContain('Reference ID');
    expect(html).toContain('Email address');
    expect(html).toContain('Check Status');
    expect(html).toContain('href="/careers"');
    expect(html).toContain('Browse open roles');
    expect(html).not.toContain('Recruitment &amp; Candidate Pipeline');
    expect(html).not.toContain('Talent Engine');
  });

  it('renders the recruiter pipeline board for authenticated admins', () => {
    useAuthStore.setState({
      accessToken: 'test-token',
      refreshToken: null,
      user: {
        id: 'admin-1',
        email: 'admin@veyrootech.com',
        firstName: 'Admin',
        lastName: 'User',
        fullName: 'Admin User',
        status: 'active',
        permissions: ['applications:read'],
        isAdmin: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      isAuthenticated: true,
      isLoading: false,
    });

    const html = renderApplicationsPage();

    expect(html).toContain('Recruitment &amp; Candidate Pipeline');
    expect(html).toContain('Talent Engine');
    expect(html).toContain('Total Pipeline');
    expect(html).not.toContain('Look up your submission');
  });
});
