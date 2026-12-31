import { describe, it, expect, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppLayout } from '../AppLayout';
import { AuthLayout } from '../AuthLayout';
import { useAuthStore } from '@/core/auth/auth.store';
import { useUIStore } from '@/core/stores/ui.store';

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/']}>
        {ui}
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Layouts', () => {
  beforeEach(() => {
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
    useUIStore.setState({
      adminBarMinimized: false,
    });
  });

  describe('AppLayout', () => {
    it('renders header, main outlet, and footer for public visitors without AdminBar', () => {
      const html = renderWithProviders(<AppLayout />);

      expect(html).toContain('VEYROO');
      expect(html).toContain('TECH');
      expect(html).not.toContain('Check system status');
      expect(html).not.toContain('href="/health"');
      expect(html).not.toContain('SUPER ADMIN');
      expect(html).not.toContain('STAFF EDITOR');
      expect(html).not.toContain('lg:pl-[248px]');
    });

    it('dynamically injects left-side AdminBar when an administrator is authenticated', () => {
      useAuthStore.setState({
        isAuthenticated: true,
        user: {
          firstName: 'Admin',
          lastName: 'User',
          fullName: 'Admin User',
          email: 'admin@veyroo.tech',
          isAdmin: true,
          permissions: [],
          status: 'active',
        },
      });

      const html = renderWithProviders(<AppLayout />);

      expect(html).toContain('aria-label="Administrative toolbar"');
      expect(html).not.toContain('SUPER ADMIN');
      expect(html).not.toContain('STAFF EDITOR');
      expect(html).not.toContain('Mode Controls');
      expect(html).not.toContain('Edit Mode');
      expect(html).toContain('aria-label="Open user profile menu"');
      expect(html).toContain('lg:left-0');
      expect(html).toContain('lg:pl-[248px]');
      expect(html).not.toContain('lg:pr-64');
      expect(html).toContain('top-20');
      expect(html).toContain('Ask Veyroo');
      expect(html).toContain('lg:right-6');
      expect(html).not.toContain('lg:right-72');
    });

    it('omits lg:pl-[248px] left offset and renders left-side expand trigger when AdminBar is minimized', () => {
      useAuthStore.setState({
        isAuthenticated: true,
        user: {
          firstName: 'Admin',
          lastName: 'User',
          fullName: 'Admin User',
          email: 'admin@veyroo.tech',
          isAdmin: true,
          permissions: [],
          status: 'active',
        },
      });
      useUIStore.setState({ adminBarMinimized: true });

      const html = renderWithProviders(<AppLayout />);

      expect(html).not.toContain('lg:pl-[248px]');
      expect(html).toContain('top-20');
      expect(html).toContain('left-4 lg:left-6');
      expect(html).toContain('Ask Veyroo');
      expect(html).toContain('aria-label="Expand Admin Bar"');
      expect(html).toContain('lg:right-6');
    });

    it('offsets workspace shell via lg:pl-[248px] and hides duplicate header logo on lg+ when left sidebar is expanded', () => {
      useAuthStore.setState({
        isAuthenticated: true,
        user: {
          firstName: 'Admin',
          lastName: 'User',
          fullName: 'Admin User',
          email: 'admin@veyroo.tech',
          isAdmin: true,
          permissions: [],
          status: 'active',
        },
      });

      const html = renderWithProviders(<AppLayout />);

      expect(html).toContain('lg:pl-[248px]');
      const headerHtml = html.match(/<header[\s\S]*?<\/header>/);
      expect(headerHtml).not.toBeNull();
      expect(headerHtml![0]).toContain('lg:hidden');
    });
  });

  describe('AuthLayout', () => {
    it('renders auth shell with brand link and encryption footer', () => {
      const html = renderToStaticMarkup(
        <MemoryRouter initialEntries={['/login']}>
          <AuthLayout />
        </MemoryRouter>
      );

      expect(html).toContain('Back to Site');
      expect(html).toContain('Enterprise End-to-End Encryption');
    });
  });
});
