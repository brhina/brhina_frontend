import { isValidElement } from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, matchRoutes } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HealthPage } from '../pages/HealthPage';
import { routes } from '@/app/router';
import { useAuthStore } from '@/core/auth/auth.store';
import { PermissionGuard } from '@/core/auth/guards/PermissionGuard';
import { queryKeys } from '@/core/cache/query-keys.factory';

function renderHealthPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  queryClient.setQueryData(queryKeys.health.system(), {
    status: 'healthy',
    uptime: 3600,
    timestamp: '2026-12-29T00:00:00.000Z',
  });

  queryClient.setQueryData(queryKeys.health.detailed(), {
    status: 'healthy',
    uptime: 3600,
    timestamp: '2026-12-29T00:00:00.000Z',
    database: { status: 'up', latencyMs: 3.2 },
    redis: { status: 'up', latencyMs: 1.1 },
    queue: { status: 'up', latencyMs: 2.8 },
    memory: { heapUsedMb: 42.1, heapTotalMb: 64, rssMb: 85.4 },
    process: { pid: 1234, nodeVersion: 'v22.0.0', platform: 'linux' },
  });

  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/health']}>
        <HealthPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('HealthPage access control', () => {
  beforeEach(() => {
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  });

  it('guards the /health route with PermissionGuard requireAdmin', () => {
    const matched = matchRoutes(routes, '/health');
    expect(matched).not.toBeNull();

    const guardMatch = matched!.find(
      (m) =>
        isValidElement(m.route.element) &&
        m.route.element.type === PermissionGuard,
    );

    expect(guardMatch).toBeDefined();
    expect(
      (guardMatch!.route.element as React.ReactElement<{ requireAdmin?: boolean }>)
        .props.requireAdmin,
    ).toBe(true);
  });

  it('blocks public unauthenticated visitors and non-admin users', () => {
    const publicHtml = renderHealthPage();
    expect(publicHtml).toBe('');

    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        firstName: 'Staff',
        lastName: 'Member',
        fullName: 'Staff Member',
        email: 'staff@veyroo.tech',
        isAdmin: false,
        permissions: ['analytics:read', 'audit:read'],
        status: 'active',
      },
    });

    const staffHtml = renderHealthPage();
    expect(staffHtml).toBe('');
  });

  it('renders telemetry and diagnostics for authenticated admins', () => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        firstName: 'Jane',
        lastName: 'Admin',
        fullName: 'Jane Admin',
        email: 'admin@veyroo.tech',
        isAdmin: true,
        permissions: [],
        status: 'active',
      },
    });

    const adminHtml = renderHealthPage();
    expect(adminHtml).toContain('System Telemetry &amp; Health');
    expect(adminHtml).toContain('Distributed Infrastructure Nodes');
    expect(adminHtml).toContain('Runtime Diagnostics &amp; Telemetry');
    expect(adminHtml).toContain('Admin Only');
  });
});
