import { describe, it, expect, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DashboardPage } from '../DashboardPage';
import { useAuthStore } from '@/core/auth/auth.store';

describe('DashboardPage', () => {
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

    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  });

  const renderDashboard = () => {
    return renderToStaticMarkup(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      </QueryClientProvider>
    );
  };

  it('renders Member Workspace for standard authenticated users', () => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        firstName: 'Alice',
        lastName: 'Client',
        fullName: 'Alice Client',
        email: 'alice@client.com',
        isAdmin: false,
        permissions: [],
        status: 'active',
      },
    });

    const html = renderDashboard();

    expect(html).toContain('Member Workspace');
    expect(html).toContain('Track your application status, saved bookings, and project collaborations.');
    expect(html).toContain('Alice Client');
    expect(html).toContain('Active Member');
    expect(html).toContain('Active Consultations');
    expect(html).toContain('Career Applications');
    expect(html).toContain('Start an Enterprise Project');
    expect(html).not.toContain('Operations Overview');
  });

  it('renders Doop Operations Overview dashboard with KPIs, Inbound Project Demand, Service Health, and Recent Consultation Requests for admin staff', () => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        firstName: 'Birhina',
        lastName: 'Wubet',
        fullName: 'Birhina Wubet',
        email: 'admin@veyroo.tech',
        isAdmin: true,
        permissions: ['system:admin'],
        status: 'active',
      },
    });

    const html = renderDashboard();

    expect(html).toContain('Operations Overview');
    expect(html).toContain('API HEALTHY');
    expect(html).toContain('Search leads, bookings…');
    expect(html).toContain('+ New service');
    expect(html).toContain('OPEN CONSULTATIONS');
    expect(html).toContain('QUALIFIED LEADS');
    expect(html).toContain('CANDIDATE REVIEWS');
    expect(html).toContain('NEWSLETTER REACH');
    expect(html).toContain('Inbound Project Demand');
    expect(html).toContain('SERVICE HEALTH');
    expect(html).toContain('PostgreSQL Primary');
    expect(html).toContain('Redis Cache &amp; BullMQ');
    expect(html).toContain('AI Assistant Index');
    expect(html).toContain('SMTP Notification Relay');
    expect(html).toContain('Recent Consultation Requests');
    expect(html).toContain('/consultations');
    expect(html).toContain('/leads');
    expect(html).toContain('/applications');
    expect(html).toContain('/newsletter');
    expect(html).toContain('/services?create=true');
    expect(html).toContain('/health');
    expect(html).toContain('max-w-7xl mx-auto');
  });
});
