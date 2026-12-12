import { APP_CONFIG } from '@/core/config/constants';
import type {
  CompetencyItem,
  HeroActionLabels,
} from './settings-content.types';

/**
 * Retired technical, route-binding, and dead page keys that must not be
 * exposed for editing in the Pages & Content settings screen.
 */
export const RETIRED_PAGE_SETTING_KEYS: ReadonlySet<string> = new Set([
  'home.hero.titleHighlight',
  'home.hero.loadingText',
  'home.hero.primaryCtaHref',
  'home.hero.secondaryCtaHref',
  'home.hero.actionLabels',
  'home.competencies.fallbackItems',
  'process.sectionCtaLabel',
  'process.cta.title',
  'process.cta.description',
  'process.cta.buttonLabel',
  'process.cta.buttonHref',
  'home.testimonials.loadingText',
  'home.cta.primaryHref',
  'home.cta.secondaryHref',
  'about.cta.buttonHref',
  'footer.aboutLinkLabel',
]);

export const DEFAULT_HERO_ACTION_LABELS: HeroActionLabels = {
  blog: 'Read Article',
  training: 'Request team training',
  consultation: 'Request a call',
  product: 'View product',
  solution: 'See how it works',
  service: 'View service details',
  portfolio: 'View Case Study',
  default: 'Explore Update',
};

export const DEFAULT_COMPETENCY_FALLBACK_ITEMS: CompetencyItem[] = [
  {
    title: 'Payment Tracking and Reconciliation',
    description: 'Match payments to orders and spot missing or duplicate charges.',
    icon: 'CreditCard',
    href: '/solutions/fintech-modernization-payments',
  },
  {
    title: 'Online Clinic Visits and Patient Records',
    description: 'Bring video visits, patient messages and records together.',
    icon: 'Activity',
    href: '/solutions/healthtech-compliant-cloud',
  },
  {
    title: 'Online Orders, Stock and Delivery Tracking',
    description: 'Follow each order from checkout to delivery.',
    icon: 'Truck',
    href: '/solutions/ecommerce-logistics-infrastructure',
  },
];

/**
 * Frontend Veyroo Tech defaults matching backend seed values so the app
 * renders complete Veyroo Tech branding on initial paint or offline states.
 */
export const DEFAULT_PUBLIC_SETTINGS: Record<string, unknown> = {
  'company.name': 'Veyroo Tech',
  'company.tagline': 'Engineering Digital Mastery',
  'company.email': APP_CONFIG.supportEmail,
  'company.phone': '+251 11 000 0000',
  'company.address': 'Addis Ababa & Mekelle, Ethiopia',

  'contact.supportEmail': APP_CONFIG.supportEmail,
  'contact.businessHours': 'Monday – Friday: 08:00 – 18:00 EAT',
  'contact.headquarters': 'Addis Ababa & Mekelle, Ethiopia',
  'contact.badge': 'Questions and project requests',
  'contact.title': 'Get in Touch with {{companyName}}',
  'contact.description':
    'Tell us what you want to change and who it would help. We can talk through options, timing and cost, even if you’re still working out the details.',

  'seo.defaultTitle': 'Veyroo Tech | Business Websites, Apps and Software',
  'seo.defaultDescription':
    'Veyroo Tech builds websites, mobile apps and tools for everyday work. Get help with online bookings, payments, staff approvals and more.',

  'social.github': 'https://github.com/veyroo-tech',
  'social.linkedin': 'https://linkedin.com/company/veyroo-tech',
  'social.twitter': 'https://twitter.com/veyrootech',

  'home.hero.badge': 'Veyroo Tech',
  'home.hero.kicker': 'Websites, apps and business software',
  'home.hero.title': 'Make everyday work easier for your team and customers',
  'home.hero.subtitle':
    'Let customers book online, help staff track orders or bring scattered records together. Tell us what takes too much time today.',
  'home.hero.primaryCtaLabel': 'Discuss your project',
  'home.hero.secondaryCtaLabel': 'See what we build',

  'home.competencies.badge': 'Examples by industry',
  'home.competencies.title': 'What would you like to make easier?',
  'home.competencies.description':
    'See how a shop can track deliveries, a clinic can offer video visits and a finance team can match payments to orders.',
  'home.competencies.cardCtaLabel': 'Learn more',

  'process.badge': 'Working with us',
  'process.title': 'From the first conversation to launch',
  'process.description':
    'You bring an example of the problem. We agree on a plan and show you the work as it takes shape.',

  'home.testimonials.badge': 'Client stories',
  'home.testimonials.title': 'What our clients say',
  'home.testimonials.description':
    'Hear from people who worked with {{companyName}} to change how their teams and customers use software.',
  'home.testimonials.ctaLabel': 'Read client stories',
  'home.testimonials.emptyText':
    'Client endorsements and partner reviews will appear here once published.',

  'home.cta.title': 'Unsure which service fits?',
  'home.cta.description':
    'Tell us about a task that takes too long or a problem customers keep reporting. We’ll help you choose a practical next step.',
  'home.cta.primaryLabel': 'Request a consultation',
  'home.cta.secondaryLabel': 'View Case Studies',

  'about.banner.badge': 'About {{companyName}}',
  'about.banner.title': 'We love solving everyday problems.',
  'about.banner.description':
    'We build websites, mobile apps and business software around the way you work. You know where the day gets complicated. That’s where we start.',
  'about.story.badge': 'Our story',
  'about.story.title': 'The idea that got us started',
  'about.story.description':
    'We started {{companyName}} to give people more time for the work they enjoy. Picture a shop owner finding an order without scrolling through messages, or a customer booking a visit after closing time. Those are the moments that get us excited to build.',
  'about.mission.title': 'Our mission',
  'about.mission.text':
    'Make everyday tasks easier by building software with the people who use it.',
  'about.vision.title': 'Our vision',
  'about.vision.text':
    'We want every business, from a local shop to a growing company, to have a say in how its software works.',
  'about.stats': [
    { value: 'Ethiopia', label: 'Based in', icon: 'MapPin' },
  ],
  'about.values.title': 'What it’s like to work with us',
  'about.cta.title': 'What would you like to make easier?',
  'about.cta.description':
    'Tell us about one task that takes too long. A few sentences are enough to start a conversation.',
  'about.cta.buttonLabel': 'Talk to us',

  'company.values': [
    {
      title: 'Can I start with just an idea?',
      description:
        'Yes. Tell us who you want to help and walk us through what they do today. We’ll ask questions and sketch a first version together.',
      icon: 'Users',
    },
    {
      title: 'How will I know what it costs?',
      description:
        'We explain what each option includes, what it costs and how long it could take. You choose what to build first and what can wait.',
      icon: 'FileCheck',
    },
    {
      title: 'Can my team try it before launch?',
      description:
        'Yes. We share working versions so your team can try real tasks, point out anything confusing and see how their feedback changes the design.',
      icon: 'Compass',
    },
    {
      title: 'What happens when we go live?',
      description:
        'We check the main tasks with you, show your team how to use the new tools and agree on who will handle updates and support.',
      icon: 'Rocket',
    },
  ],

  'company.proof_points': [
    { label: 'Clear project costs', icon: 'CheckCircle2' },
    { label: 'Access controls for staff', icon: 'ShieldCheck' },
    { label: 'Updates as we build', icon: 'Zap' },
  ],

  'company.process_steps': [
    {
      step: '01',
      title: 'Show us the problem',
      description:
        'Walk us through a real task. We ask who does it, where work gets stuck and what a better result would look like.',
      icon: 'Search',
    },
    {
      step: '02',
      title: 'Agree on a plan',
      description:
        'We outline what to build first, how long it could take and what it will cost. You decide what to include.',
      icon: 'Compass',
    },
    {
      step: '03',
      title: 'Try it as we build',
      description:
        'Your team tries the main tasks on a working version. We use your feedback to fix problems and refine the details.',
      icon: 'Code2',
    },
    {
      step: '04',
      title: 'Launch with your team',
      description:
        'We check the finished work together, help you go live and show staff how to use the new tools.',
      icon: 'Rocket',
    },
  ],

  'testimonials.banner.badge': 'Client Endorsements & Proof',
  'testimonials.banner.title': 'Wall of Verified Client Love',
  'testimonials.banner.description':
    'Honest assessments, technical feedback, and engineering endorsements from leadership teams across the globe.',

  'newsletter.badge': 'Veyroo Tech newsletter',
  'newsletter.title': 'Practical ideas for your business',
  'newsletter.description':
    'Get tips on making your website easier to use, cutting down on paperwork and choosing software that fits your team. Unsubscribe anytime.',

  'footer.description':
    'We build websites, mobile apps and business software to help customers book services, teams track work and owners see how things are going.',

  'legal.entityName': 'Veyroo Tech',
  'legal.jurisdiction':
    'Federal Democratic Republic of Ethiopia (Personal Data Protection Proclamation No. 1321/2024), aligned with GDPR & UK GDPR principles',
  'legal.privacyEmail': APP_CONFIG.supportEmail,
  'legal.legalEmail': APP_CONFIG.supportEmail,
  'legal.securityEmail': APP_CONFIG.supportEmail,
  'legal.dpoTitle': 'Data Protection Officer (DPO)',
  'legal.effectiveDate': '2026-11-30',
  'legal.retentionLeadsDays': 730,
  'legal.retentionApplicationsDays': 365,
  'legal.retentionAnalyticsDays': 180,
  'legal.retentionAuditDays': 365,
  'legal.cookieConsentEnabled': true,
};

export interface PageContentSectionMeta {
  id: string;
  title: string;
  description: string;
  prefixes: readonly string[];
}

export const PAGES_CONTENT_SECTIONS: readonly PageContentSectionMeta[] = [
  {
    id: 'home-hero',
    title: 'Home — Hero & Proof Points',
    description: 'Primary landing headline, CTA buttons, and credibility strip.',
    prefixes: ['home.hero.', 'company.proof_points'],
  },
  {
    id: 'home-capabilities',
    title: 'Home — Competencies & Delivery Framework',
    description: 'Capabilities grid copy and the 4-stage engineering delivery framework.',
    prefixes: ['home.competencies.', 'process.', 'company.process_steps'],
  },
  {
    id: 'home-testimonials-cta',
    title: 'Home — Endorsements & Conversion Banner',
    description: 'Homepage client endorsements intro and bottom consultation prompt.',
    prefixes: ['home.testimonials.', 'home.cta.'],
  },
  {
    id: 'about-page',
    title: 'About Page — Story and Working Together',
    description: 'Edit the company story, facts, mission, vision, client questions and contact invitation.',
    prefixes: ['about.', 'company.values'],
  },
  {
    id: 'testimonials-contact',
    title: 'Testimonials & Contact Pages',
    description: 'Hero headers and introductory copy for endorsements and contact intake.',
    prefixes: ['testimonials.', 'contact.'],
  },
  {
    id: 'newsletter-footer',
    title: 'Newsletter & Global Footer',
    description: 'Newsletter signup and company description in the footer.',
    prefixes: ['newsletter.', 'footer.'],
  },
];

export interface StructuredItemFieldConfig {
  name: string;
  label: string;
  multiline?: boolean;
}

/**
 * Editable visual fields per structured list setting so internal keys such
 * as `icon` and `step` remain intact without confusing editors as raw JSON.
 */
export const STRUCTURED_LIST_FIELDS: Record<string, readonly StructuredItemFieldConfig[]> = {
  'about.stats': [
    { name: 'value', label: 'Detail' },
    { name: 'label', label: 'Label' },
  ],
  'company.values': [
    { name: 'title', label: 'Question' },
    { name: 'description', label: 'Answer', multiline: true },
  ],
  'company.proof_points': [{ name: 'label', label: 'Proof Statement' }],
  'company.process_steps': [
    { name: 'title', label: 'Stage Title' },
    { name: 'description', label: 'Stage Summary', multiline: true },
  ],
};
