import { describe, it, expect, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SettingsPage } from '../pages/SettingsPage';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { SettingType, SettingGroupEnum } from '../../domain/enums/setting.enums';
import type { SettingEntity } from '../../domain/entities/setting.entity';
import { useAuthStore } from '@/core/auth/auth.store';

const MOCK_SETTINGS: SettingEntity[] = [
  {
    id: 's-company-name',
    key: 'company.name',
    value: 'Veyroo Tech',
    type: SettingType.STRING,
    group: SettingGroupEnum.COMPANY,
    label: 'Company Name',
    description: 'Official corporate legal name',
    isPublic: true,
  },
  {
    id: 's-company-tagline',
    key: 'company.tagline',
    value: 'Engineering Digital Mastery',
    type: SettingType.STRING,
    group: SettingGroupEnum.COMPANY,
    label: 'Company Tagline',
    description: 'Corporate tagline',
    isPublic: true,
  },
  {
    id: 's-seo-title',
    key: 'seo.defaultTitle',
    value: 'Veyroo Tech | Enterprise Software',
    type: SettingType.STRING,
    group: SettingGroupEnum.SEO,
    label: 'Default SEO Title',
    description: 'Default title template',
    isPublic: true,
  },
  {
    id: 's-system-maint',
    key: 'system.maintenanceMode',
    value: false,
    type: SettingType.BOOLEAN,
    group: SettingGroupEnum.SYSTEM,
    label: 'Maintenance Mode',
    description: 'Operational maintenance toggle',
    isPublic: false,
  },
];

describe('SettingsPage Layout & Grouped Tabs', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });

    queryClient.setQueryData(queryKeys.settings.group('all'), MOCK_SETTINGS);
    queryClient.setQueryData(queryKeys.settings.defaults(), {});

    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        id: 'usr-admin-1',
        firstName: 'System',
        lastName: 'Admin',
        fullName: 'System Admin',
        email: 'admin@veyroo.tech',
        status: 'active',
        isAdmin: true,
        permissions: ['*'],
      },
    });
  });

  const renderPage = () => {
    return renderToStaticMarkup(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <SettingsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );
  };

  it('removes the "All Settings" tab entirely', () => {
    const html = renderPage();
    expect(html).not.toContain('All Settings');
    expect(html).not.toContain('Complete System Configuration Registry');
  });

  it('renders the 3 grouped tab clusters in sidebar and mobile navigation', () => {
    const html = renderPage();

    // Grouped cluster headers
    expect(html).toContain('Organization &amp; Identity');
    expect(html).toContain('Web Presence &amp; Content');
    expect(html).toContain('Platform &amp; Operations');

    // Individual category tabs
    expect(html).toContain('Company &amp; Brand');
    expect(html).toContain('Contact Coordinates');
    expect(html).toContain('Social Profiles');
    expect(html).toContain('Pages &amp; Content');
    expect(html).toContain('SEO &amp; Metadata');
    expect(html).toContain('Email &amp; SMTP');
    expect(html).toContain('Integrations &amp; APIs');
    expect(html).toContain('System &amp; Flags');
  });

  it('defaults to Company & Brand category and renders its settings with search/filter bar', () => {
    const html = renderPage();

    // Header context
    expect(html).toContain('Platform Brand &amp; Corporate Identity');
    expect(html).toContain('Company Name');
    expect(html).toContain('company.name');
    expect(html).toContain('Veyroo Tech');
    expect(html).toContain('Company Tagline');

    // In-group search and filter toolbar
    expect(html).toContain('Search in Platform Brand &amp; Corporate Identity...');
    expect(html).toContain('Public (2)');
    expect(html).toContain('Protected (0)');

    // Settings from other categories should not appear in this category view
    expect(html).not.toContain('Maintenance Mode');
  });

  it('renders mobile dropdown jump selector with optgroups', () => {
    const html = renderPage();
    expect(html).toContain('Select Configuration Category');
    expect(html).toContain('label="Organization &amp; Identity"');
    expect(html).toContain('label="Web Presence &amp; Content"');
    expect(html).toContain('label="Platform &amp; Operations"');
  });
});
