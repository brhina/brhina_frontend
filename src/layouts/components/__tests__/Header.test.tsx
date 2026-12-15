import { describe, it, expect, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Header } from '../Header';
import { useAuthStore } from '@/core/auth/auth.store';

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

describe('Header', () => {
  beforeEach(() => {
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  });

  it('renders brand identity and primary navigation items', () => {
    const html = renderWithProviders(<Header />);

    expect(html).toContain('VEYROO');
    expect(html).toContain('TECH');
    expect(html).toContain('Services');
    const navHtml = html.split('</nav>')[0];
    expect(navHtml).not.toContain('href="/consultations"');
    expect(html).not.toContain('Solutions');
    expect(html).toContain('Products');
    expect(html).not.toContain('Portfolio');
    expect(html).toContain('Case Studies');
    expect(html).not.toContain('/process');
    expect(html).toContain('Blog');
    expect(html).toContain('Careers');
    expect(html).toContain('About');
    expect(navHtml).not.toContain('Book');
    expect(navHtml).not.toContain('Hiring');
    expect(navHtml).not.toContain('Testimonials');
  });

  it('renders unified Contact dropdown button with consultation, leads, and contact options for public visitors', () => {
    const html = renderWithProviders(<Header />);

    expect(html).toContain('Sign In');
    // Unified contact dropdown trigger button
    expect(html).toContain('>Contact<');
    // Dropdown options
    expect(html.match(/href="\/consultations"/g)).toHaveLength(1);
    expect(html).toContain('Book Consultation &amp; Training');
    expect(html).toContain('/leads');
    expect(html).toContain('Leads');
    expect(html).toContain('Project Scoping');
    expect(html).toContain('/contact');
    expect(html).toContain('Contact Us');
  });

  it('renders user avatar and contact dropdown for authenticated non-elevated users', () => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        firstName: 'Alex',
        lastName: 'Morgan',
        fullName: 'Alex Morgan',
        email: 'alex@veyroo.tech',
        isAdmin: false,
        permissions: [],
        status: 'active',
      },
    });

    const html = renderWithProviders(<Header />);

    expect(html).toContain('AM'); // Initials on Avatar
    expect(html).not.toContain('>Alex Morgan<');
    expect(html).not.toContain('Sign In');
    // Contact dropdown is still accessible to non-elevated authenticated users
    expect(html).toContain('>Contact<');
    expect(html.match(/href="\/consultations"/g)).toHaveLength(1);
  });

  it('renders navbar at increased full width with w-full', () => {
    const html = renderWithProviders(<Header />);

    expect(html).toContain('w-full');
    expect(html).not.toContain('max-w-7xl');
  });

  it('omits admin bar routes and public contact dropdown for elevated administrators', () => {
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

    const html = renderWithProviders(<Header />);

    expect(html).not.toContain('>Jane Admin<');
    expect(html).not.toContain('Super Admin');
    // General public routes remain in header tabs
    expect(html).toContain('Services');
    expect(html).not.toContain('Solutions');
    expect(html).toContain('Products');
    expect(html).toContain('Case Studies');
    expect(html).toContain('Blog');

    // For elevated admins, public intake button is omitted (accessed via AdminBar)
    expect(html).not.toContain('>Contact<');
    expect(html).not.toContain('href="/consultations"');
  });

  it('hides theme switcher and notification bell in mobile view with hidden lg:inline-block', () => {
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

    const html = renderWithProviders(<Header />);

    // Theme toggle container should contain hidden lg:inline-block
    expect(html).toContain('hidden lg:inline-block');
    // Notification bell container should contain hidden lg:inline-block
    expect(html).toContain('View notifications');
  });
});
