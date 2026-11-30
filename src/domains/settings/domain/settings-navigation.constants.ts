import type { ComponentType } from 'react';
import {
  Building2,
  PhoneCall,
  Share2,
  Scale,
  LayoutTemplate,
  Search,
  Mail,
  KeyRound,
  Sliders,
} from 'lucide-react';
import { SettingGroupEnum } from './enums/setting.enums';

export interface SettingTabMeta {
  key: string;
  label: string;
  shortLabel: string;
  title: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
}

export interface SettingClusterMeta {
  id: string;
  name: string;
  badge: string;
  icon: ComponentType<{ className?: string }>;
  description: string;
  tabs: SettingTabMeta[];
}

export const SETTINGS_CLUSTERS: SettingClusterMeta[] = [
  {
    id: 'identity',
    name: 'Organization & Identity',
    badge: 'General',
    icon: Building2,
    description: 'Corporate brand, communication channels, and official public presence',
    tabs: [
      {
        key: SettingGroupEnum.COMPANY,
        label: 'Company & Brand',
        shortLabel: 'Company',
        title: 'Platform Brand & Corporate Identity',
        description: 'Core brand identity, business entity details, legal designations, and official trademark metadata.',
        icon: Building2,
      },
      {
        key: SettingGroupEnum.CONTACT,
        label: 'Contact Coordinates',
        shortLabel: 'Contact',
        title: 'Physical & Digital Communications Channels',
        description: 'Inquiry routing addresses, corporate telephone lines, office locations, and operational hours.',
        icon: PhoneCall,
      },
      {
        key: SettingGroupEnum.SOCIAL,
        label: 'Social Profiles',
        shortLabel: 'Social',
        title: 'Corporate Social Profiles & Communities',
        description: 'Public profile handles for LinkedIn, GitHub, X (Twitter), and developer community hubs.',
        icon: Share2,
      },
      {
        key: SettingGroupEnum.LEGAL,
        label: 'Legal & Compliance',
        shortLabel: 'Legal',
        title: 'Privacy Policies, Terms & Data Governance',
        description: 'Legal entity designation, DPO/privacy contacts, data retention periods, governing jurisdiction, and cookie consent settings.',
        icon: Scale,
      },
    ],
  },
  {
    id: 'content',
    name: 'Web Presence & Content',
    badge: 'Marketing',
    icon: LayoutTemplate,
    description: 'Public page copy, hero sections, and search indexing metadata',
    tabs: [
      {
        key: SettingGroupEnum.PAGES,
        label: 'Pages & Content',
        shortLabel: 'Pages',
        title: 'Marketing Page Content & Live Copy',
        description:
          'Editable editorial copy for home hero, competencies, delivery framework, testimonials, about, contact, newsletter, and footer.',
        icon: LayoutTemplate,
      },
      {
        key: SettingGroupEnum.SEO,
        label: 'SEO & Metadata',
        shortLabel: 'SEO',
        title: 'Search Engine Optimization & Indexing',
        description: 'Default title templates, meta description summaries, canonical URLs, and crawler indexing rules.',
        icon: Search,
      },
    ],
  },
  {
    id: 'platform',
    name: 'Platform & Operations',
    badge: 'System',
    icon: Sliders,
    description: 'Mail transports, third-party API credentials, and runtime governance',
    tabs: [
      {
        key: SettingGroupEnum.EMAIL,
        label: 'Email & SMTP',
        shortLabel: 'Email',
        title: 'Transactional Mail & SMTP Transport',
        description: 'Dispatch servers, DKIM credentials, outbound sender addresses, port definitions, and relays.',
        icon: Mail,
      },
      {
        key: SettingGroupEnum.INTEGRATIONS,
        label: 'Integrations & APIs',
        shortLabel: 'Integrations',
        title: 'Third-Party Services & Webhook Endpoints',
        description: 'Telemetry trackers, payment gate keys, cloud storage endpoints, and CDN webhooks.',
        icon: KeyRound,
      },
      {
        key: SettingGroupEnum.SYSTEM,
        label: 'System & Flags',
        shortLabel: 'System',
        title: 'Operational Governance & Runtime Flags',
        description: 'Maintenance mode toggles, rate limits, access guards, caching parameters, and debugging flags.',
        icon: Sliders,
      },
    ],
  },
];

export const SETTINGS_TABS: SettingTabMeta[] = SETTINGS_CLUSTERS.flatMap(
  (cluster) => cluster.tabs,
);
