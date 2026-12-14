import { describe, it, expect, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { Navigation } from '../Navigation';
import { useAuthStore } from '@/core/auth/auth.store';
import { useUIStore } from '@/core/stores/ui.store';

describe('Navigation', () => {
  beforeEach(() => {
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
    useUIStore.setState({
      sidebarOpen: false,
    });
  });

  it('renders closed when sidebarOpen is false', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/']}>
        <Navigation />
      </MemoryRouter>
    );

    expect(html).not.toContain('Our Work');
  });

  it('renders navigation drawer links when sidebarOpen is true', () => {
    useUIStore.setState({ sidebarOpen: true });

    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/']}>
        <Navigation />
      </MemoryRouter>
    );

    expect(html).toContain('Our Work');
    expect(html).toContain('Services');
    expect(html).toContain('Products');
    expect(html).toContain('Case Studies');
    expect(html).not.toMatch(/href="\/(?:solutions|portfolio)/);
    expect(html).toContain('Careers');
    expect(html).toContain('Candidate Portal');
    expect(html).toContain('Start a Project');
  });

  it('renders mobile notifications shortcut when authenticated', () => {
    useUIStore.setState({ sidebarOpen: true });
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        id: 'usr-1',
        firstName: 'Ada',
        lastName: 'Lovelace',
        fullName: 'Ada Lovelace',
        email: 'ada@veyroo.tech',
        status: 'active',
        isAdmin: false,
        permissions: [],
      },
    });

    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/']}>
        <Navigation />
      </MemoryRouter>
    );

    expect(html).toContain('min-[360px]:grid-cols-2');
    expect(html).toContain('Notifications');
    expect(html).toContain('Dashboard');
    expect(html).not.toContain('Edit Mode');
  });

  it('omits Edit Mode toggle for authenticated administrators in mobile drawer', () => {
    useUIStore.setState({ sidebarOpen: true });
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        id: 'usr-admin',
        firstName: 'Jane',
        lastName: 'Admin',
        fullName: 'Jane Admin',
        email: 'admin@veyroo.tech',
        status: 'active',
        isAdmin: true,
        permissions: [],
      },
    });

    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/']}>
        <Navigation />
      </MemoryRouter>
    );

    expect(html).toContain('Jane Admin');
    expect(html).not.toContain('Edit Mode');
  });
});
