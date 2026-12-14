import { describe, it, expect, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { AdminBar } from '../AdminBar';
import { useAuthStore } from '@/core/auth/auth.store';
import { useUIStore } from '@/core/stores/ui.store';

describe('AdminBar', () => {
  beforeEach(() => {
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
    useUIStore.setState({
      viewMode: 'grid',
      adminBarMinimized: false,
    });
  });

  it('does not render for public unauthenticated visitors', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <AdminBar />
      </MemoryRouter>
    );

    expect(html).toBe('');
  });

  it.each([
    { permissions: [] },
    { permissions: ['solutions:read', 'portfolio:write'] },
  ])('does not render for users without active permissions ($permissions)', ({ permissions }) => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        firstName: 'Public',
        lastName: 'User',
        fullName: 'Public User',
        email: 'public@veyroo.tech',
        isAdmin: false,
        permissions,
        status: 'active',
      },
    });

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <AdminBar />
      </MemoryRouter>
    );

    expect(html).toBe('');
  });

  it('renders for administrator with quick access links without mode controls', () => {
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

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <AdminBar />
      </MemoryRouter>
    );

    expect(html).not.toContain('Super Admin');
    expect(html).not.toContain('Jane Admin');
    expect(html).not.toContain('admin@veyroo.tech');
    expect(html).not.toContain('Mode Controls');
    expect(html).not.toContain('Edit Mode');
    expect(html).toContain('/dashboard');
    expect(html).toContain('/leads');
    expect(html).toContain('/applications');
    expect(html).toContain('/newsletter');
    expect(html).toContain('/settings');
  });

  it('renders for staff member with explicit permissions', () => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        firstName: 'Editor',
        lastName: 'One',
        fullName: 'Editor One',
        email: 'editor@veyroo.tech',
        isAdmin: false,
        permissions: ['blog:write'],
        status: 'active',
      },
    });

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <AdminBar />
      </MemoryRouter>
    );

    expect(html).toContain('aria-label="Administrative toolbar"');
    expect(html).not.toContain('Staff Editor');
    expect(html).not.toContain('Editor One');
    expect(html).not.toContain('editor@veyroo.tech');
    expect(html).not.toContain('Mode Controls');
    expect(html).not.toContain('Edit Mode');
  });

  it('renders right-side sidebar layout classes on lg viewports', () => {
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

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <AdminBar />
      </MemoryRouter>
    );

    expect(html).toContain('hidden lg:block');
    expect(html).toContain('lg:fixed');
    expect(html).toContain('lg:top-16');
    expect(html).toContain('lg:right-0');
    expect(html).toContain('lg:w-64');
  });

  it('uses an icon only for the minimize control', () => {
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

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <AdminBar />
      </MemoryRouter>
    );

    expect(html.match(/<svg/g)).toHaveLength(1);
    // Verify text labels are fully present
    expect(html).toContain('Dashboard');
    expect(html).toContain('Leads');
    expect(html).toContain('Recruiting');
    expect(html).toContain('Newsletter');
    expect(html).toContain('Media');
    expect(html).toContain('Users');
    expect(html).toContain('Settings');
    expect(html).not.toContain('View format switcher');
    expect(html).not.toContain('Showcase');
    expect(html).not.toContain('<span>Manage</span>');
    expect(html).toContain('aria-label="Minimize administrative bar"');
    expect(html).not.toContain('>Minimize<');
  });

  it('renders an icon-only expand button at the top when minimized', () => {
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
    useUIStore.setState({ adminBarMinimized: true });

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <AdminBar />
      </MemoryRouter>
    );

    expect(html).toContain('hidden lg:block');
    expect(html).toContain('aria-label="Expand Admin Bar"');
    expect(html).not.toContain('>Admin Bar<');
    expect(html).not.toContain('Edit Mode');
    expect(html).toContain('top-20');
    expect(html).not.toContain('bottom-4');
    expect(html).toContain('lucide-panel-right-close');
    expect(html).not.toContain('animate-ping');
    expect(html).not.toContain('h-2 w-2 rounded-full');
  });

  it('renders Quick Access links stacked vertically and not side-by-side', () => {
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

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <AdminBar />
      </MemoryRouter>
    );

    expect(html).toContain('Quick Access');
    // Verify vertical column stacking and full width links (no horizontal flex-wrap)
    expect(html).toContain('flex flex-col items-stretch w-full gap-1');
    expect(html).not.toContain('flex items-center gap-1 sm:gap-1.5 flex-wrap');
  });

  it('styles active tab with header nav tab styling (text-brand-600 dark:text-brand-400 font-semibold)', () => {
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

    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AdminBar />
      </MemoryRouter>
    );

    // Verify active link has header nav tab styling
    expect(html).toContain('text-brand-600');
    expect(html).toContain('dark:text-brand-400');
    expect(html).toContain('font-semibold');
  });

  it('supports both light and dark themes across full and minimized states', () => {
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

    const fullHtml = renderToStaticMarkup(
      <MemoryRouter>
        <AdminBar />
      </MemoryRouter>
    );

    // Full state has light mode and dark mode classes
    expect(fullHtml).toContain('bg-white/95');
    expect(fullHtml).toContain('text-slate-900');
    expect(fullHtml).toContain('dark:bg-slate-950/95');
    expect(fullHtml).toContain('dark:text-slate-100');
    expect(fullHtml).toContain('border-slate-200');
    expect(fullHtml).toContain('dark:border-slate-800/80');

    // Minimized state has light mode and dark mode classes
    useUIStore.setState({ adminBarMinimized: true });
    const minHtml = renderToStaticMarkup(
      <MemoryRouter>
        <AdminBar />
      </MemoryRouter>
    );

    expect(minHtml).toContain('bg-white/95');
    expect(minHtml).toContain('text-slate-800');
    expect(minHtml).toContain('dark:bg-slate-900/95');
    expect(minHtml).toContain('dark:text-slate-100');
  });
});
