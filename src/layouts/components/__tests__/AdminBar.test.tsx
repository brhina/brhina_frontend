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

  it('renders for administrator with workspace links and omits bottom profile card', () => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        firstName: 'Birhina',
        lastName: 'Wubet',
        fullName: 'Birhina Wubet',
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

    expect(html).toContain('VEYROO');
    expect(html).toContain('TECH');
    expect(html).not.toContain('Birhina Wubet');
    expect(html).not.toContain('SUPER ADMIN');
    expect(html).not.toContain('STAFF EDITOR');
    expect(html).not.toContain('>BW<');
    expect(html).not.toContain('Mode Controls');
    expect(html).not.toContain('Edit Mode');
    expect(html).toContain('/dashboard');
    expect(html).toContain('/consultations');
    expect(html).toContain('/leads');
    expect(html).toContain('/applications');
    expect(html).toContain('/analytics');
    expect(html).not.toContain('href="/services"');
    expect(html).not.toContain('href="/case-studies"');
    expect(html).toContain('/newsletter');
    expect(html).toContain('/settings');
    expect(html).toContain('/audit');
  });

  it('renders sidebar for non-admin staff member with explicit permissions without bottom profile card', () => {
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
    expect(html).not.toContain('Editor One');
    expect(html).not.toContain('STAFF EDITOR');
    expect(html).not.toContain('>EO<');
  });

  it('renders full-height left-side sidebar layout classes on lg viewports', () => {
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

    expect(html).toContain('hidden lg:flex');
    expect(html).toContain('lg:fixed');
    expect(html).toContain('lg:top-0');
    expect(html).toContain('lg:left-0');
    expect(html).toContain('lg:h-screen');
    expect(html).toContain('lg:w-[248px]');
    expect(html).toContain('lg:border-r');
    expect(html).not.toContain('lg:right-0');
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
    expect(html).toContain('Overview');
    expect(html).toContain('Consultations');
    expect(html).toContain('Leads &amp; Scoping');
    expect(html).toContain('Applications');
    expect(html).toContain('Analytics');
    expect(html).not.toContain('Services &amp; Products');
    expect(html).not.toContain('Case Studies &amp; Blog');
    expect(html).toContain('Settings &amp; Pages');
    expect(html).toContain('Audit Log');
    expect(html).toContain('aria-label="Minimize administrative bar"');
    expect(html).not.toContain('>Minimize<');
  });

  it('renders an icon-only expand button on the left when minimized', () => {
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
    expect(html).toContain('top-20 left-4');
    expect(html).toContain('lucide-panel-left-open');
    expect(html).not.toContain('lucide-panel-right-close');
  });

  it('renders WORKSPACE and CONTENT & OPS grouped sections stacked vertically', () => {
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

    expect(html).toContain('WORKSPACE');
    expect(html).toContain('CONTENT &amp; OPS');
    expect(html).toContain('flex flex-col gap-1');
  });

  it('styles active tab with light and dark mode elevated card and orange dot indicator', () => {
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

    expect(html).toContain('bg-concrete-100');
    expect(html).toContain('border-concrete-200');
    expect(html).toContain('dark:bg-carbon-900');
    expect(html).toContain('dark:border-carbon-800');
    expect(html).toContain('bg-brand-600');
    expect(html).toContain('font-semibold');
  });

  it('supports both light mode and dark mode across full and minimized states', () => {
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

    expect(fullHtml).toContain('bg-white');
    expect(fullHtml).toContain('text-carbon-950');
    expect(fullHtml).toContain('border-concrete-200');
    expect(fullHtml).toContain('dark:bg-carbon-950');
    expect(fullHtml).toContain('dark:text-white');
    expect(fullHtml).toContain('dark:border-carbon-800');

    useUIStore.setState({ adminBarMinimized: true });
    const minHtml = renderToStaticMarkup(
      <MemoryRouter>
        <AdminBar />
      </MemoryRouter>
    );

    expect(minHtml).toContain('bg-white/95');
    expect(minHtml).toContain('text-carbon-950');
    expect(minHtml).toContain('border-concrete-200');
    expect(minHtml).toContain('dark:bg-carbon-950');
    expect(minHtml).toContain('dark:text-zinc-100');
    expect(minHtml).toContain('dark:border-carbon-800');
  });

  it('keeps the top logo header fixed while the nav list scrolls and omits bottom profile footer', () => {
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

    expect(html).toContain('overflow-hidden z-40');
    expect(html).toContain('flex-1 min-h-0 overflow-y-auto');
    const [headerPart, scrollAndFooter] = html.split('<div class="flex-1 min-h-0 overflow-y-auto');
    const [scrollPart, footerPart] = scrollAndFooter.split('</nav></div>');
    expect(headerPart).toContain('VEYROO');
    expect(headerPart).not.toContain('overflow-y-auto');
    expect(scrollPart).toContain('Admin workspace navigation');
    expect(footerPart).not.toContain('Jane Admin');
    expect(footerPart).toBe('</aside>');
  });

  it('shows the Health link only to admins and hides it from non-admin staff', () => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        firstName: 'Staff',
        lastName: 'Editor',
        fullName: 'Staff Editor',
        email: 'editor@veyroo.tech',
        isAdmin: false,
        permissions: ['leads:read'],
        status: 'active',
      },
    });

    const staffHtml = renderToStaticMarkup(
      <MemoryRouter>
        <AdminBar />
      </MemoryRouter>
    );

    expect(staffHtml).toContain('Leads &amp; Scoping');
    expect(staffHtml).not.toContain('href="/health"');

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

    const adminHtml = renderToStaticMarkup(
      <MemoryRouter>
        <AdminBar />
      </MemoryRouter>
    );

    expect(adminHtml).toContain('href="/health"');
  });
});
