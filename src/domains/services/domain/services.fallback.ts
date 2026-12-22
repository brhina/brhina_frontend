import { FALLBACK_ID_PREFIX } from '@/core/cache/fallback.utils';
import type { ServiceEntity } from './entities/service.entity';
import type { FilterServicesDto } from '../infrastructure/services.dto';

/**
 * Exact seeded services from `brhina_backend/database/seeds/service-catalog.data.ts`,
 * stripped of pricing and technical tag metadata for fast public fallback display.
 */
export const FALLBACK_SERVICES: readonly ServiceEntity[] = [
  {
    id: `${FALLBACK_ID_PREFIX}service-cloud-architecture-devops`,
    name: 'Cloud Hosting and Backup Setup',
    slug: 'cloud-architecture-devops',
    tagline: 'Keep your website or app running on busy days.',
    shortDescription:
      'If your site slows down, goes offline or costs too much to run, we review your hosting and set up a plan for busy periods and outages.',
    description:
      'A sale can bring more visitors than your website can handle. We check where it slows down and adjust your hosting so it can handle more visitors when needed. We also set up backups and test how to get the site running again if something goes wrong.',
    icon: 'Cloud',
    coverImage:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    category: 'cloud',
    features: [
      'Extra capacity when traffic rises',
      'Backups and recovery checks',
      'Alerts when the site slows down',
      'A review of what you spend on hosting',
    ],
    deliverables: [
      'A hosting setup for your website or app',
      'A dashboard showing site health and usage',
      'A recovery guide your team can follow during an outage',
    ],
    technologies: [],
    estimatedTimeline: '4 - 8 weeks',
    order: 1,
    isFeatured: true,
    status: 'active',
    seo: {
      metaTitle: 'Cloud Hosting and Backup Setup | Veyroo Tech',
      metaDescription:
        'If your site slows down, goes offline or costs too much to run, we review your hosting and set up a plan for busy periods and outages.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}service-full-stack-web-apps`,
    name: 'Business Websites and Online Portals',
    slug: 'full-stack-web-apps',
    tagline: 'Let customers book, apply or track an order online.',
    shortDescription:
      'Give customers a website where they can request a service, see progress and get updates. Your team manages requests in one place.',
    description:
      'If customers call to check available dates or ask where an order stands, we can put that information online. For example, a customer can choose a time, send a booking request and check its status. Your staff can review the request and update the customer from the same website.',
    icon: 'Layers',
    coverImage:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
    category: 'web-app',
    features: [
      'Online forms and booking requests',
      'Customer accounts and status updates',
      'A staff view of incoming requests',
      'Pages that work on phones and computers',
    ],
    deliverables: [
      'A tested website with the pages and forms you agreed on',
      'A private area for staff to manage requests',
      'Website files and instructions for making updates',
    ],
    technologies: [],
    estimatedTimeline: '6 - 12 weeks',
    order: 2,
    isFeatured: true,
    status: 'active',
    seo: {
      metaTitle: 'Business Websites and Online Portals | Veyroo Tech',
      metaDescription:
        'Give customers a website where they can request a service, see progress and get updates. Your team manages requests in one place.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}service-ai-intelligent-automation`,
    name: 'AI Assistants and Task Automation',
    slug: 'ai-intelligent-automation',
    tagline: 'Spend less time sorting messages and looking up answers.',
    shortDescription:
      'An AI assistant can search your documents, sort incoming requests and draft replies for staff to review.',
    description:
      'When customers ask the same questions every day, your staff spend time searching for the right policy or price list. We use documents you approve to build an assistant that suggests an answer and shows where it came from. Your team decides which replies need a person to check them.',
    icon: 'Cpu',
    coverImage:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    category: 'ai',
    features: [
      'Answers based on your own documents',
      'Draft replies for your team to check',
      'Requests sorted by topic',
      'A handoff to staff for unclear questions',
    ],
    deliverables: [
      'An assistant connected to the documents you choose',
      'Sample questions and results for checking accuracy',
      'A guide to updating answers and tracking usage costs',
    ],
    technologies: [],
    estimatedTimeline: '8 - 14 weeks',
    order: 3,
    isFeatured: true,
    status: 'active',
    seo: {
      metaTitle: 'AI Assistants and Task Automation | Veyroo Tech',
      metaDescription:
        'An AI assistant can search your documents, sort incoming requests and draft replies for staff to review.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}service-mobile-app-development`,
    name: 'Mobile Apps for iPhone and Android',
    slug: 'mobile-app-development',
    tagline: 'Help people get work done when they’re away from a desk.',
    shortDescription:
      'We build mobile apps for customers or staff who need to book visits, receive reminders or record work on the go.',
    description:
      'A field worker might need to record a delivery where the internet is unreliable. We can build an app that saves the details on the phone and sends them when the connection returns. For customers, the same approach can support bookings, reminders and order updates.',
    icon: 'Smartphone',
    coverImage:
      'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1200&q=80',
    category: 'mobile',
    features: [
      'Layouts designed for small screens',
      'Reminders and updates on the phone',
      'Selected tasks that work offline',
      'Sign-in with a fingerprint or face on supported phones',
    ],
    deliverables: [
      'A tested app for iPhone and Android',
      'Files prepared for submission to both app stores',
      'The app’s source files and a guide to releasing updates',
    ],
    technologies: [],
    estimatedTimeline: '8 - 12 weeks',
    order: 4,
    isFeatured: true,
    status: 'active',
    seo: {
      metaTitle: 'Mobile Apps for iPhone and Android | Veyroo Tech',
      metaDescription:
        'We build mobile apps for customers or staff who need to book visits, receive reminders or record work on the go.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}service-saas-product-engineering`,
    name: 'Subscription Software for Your Customers',
    slug: 'saas-product-engineering',
    tagline: 'Sell online access to a service you run.',
    shortDescription:
      'Launch a paid online service where customers create accounts, choose a plan and manage their subscriptions.',
    description:
      'If you want to sell the same software to several businesses, each one needs a private space for its people and records. We build sign-up, payment and account management into your product. You can see which plans customers use and help them when they need to make a change.',
    icon: 'Rocket',
    coverImage:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
    category: 'saas',
    features: [
      'A private workspace for each customer',
      'Plan changes, renewals and invoices',
      'Invitations for team members',
      'Controls for who can see and change records',
    ],
    deliverables: [
      'An online product customers can sign up for',
      'Subscription billing connected to your payment provider',
      'A dashboard for managing accounts, plans and usage',
    ],
    technologies: [],
    estimatedTimeline: '10 - 16 weeks',
    order: 5,
    isFeatured: true,
    status: 'active',
    seo: {
      metaTitle: 'Subscription Software for Your Customers | Veyroo Tech',
      metaDescription:
        'Launch a paid online service where customers create accounts, choose a plan and manage their subscriptions.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}service-custom-enterprise-software`,
    name: 'Custom Software for Daily Operations',
    slug: 'custom-enterprise-software',
    tagline: 'Bring work scattered across spreadsheets into one place.',
    shortDescription:
      'Replace duplicate data entry and missed approvals with a shared system for orders, stock, staff requests or other daily tasks.',
    description:
      'When sales and warehouse staff keep separate spreadsheets, an order can change without both teams knowing. We follow a real order through your business, then build a shared record that each team can update. Managers can see what is waiting for approval and who made the last change.',
    icon: 'ShieldCheck',
    coverImage:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    category: 'custom-software',
    features: [
      'Shared records across departments',
      'Approvals with a clear next step',
      'Different access for staff and managers',
      'A history of changes to each record',
    ],
    deliverables: [
      'A working system based on your team’s process',
      'Connections to the existing tools you agree to keep',
      'Instructions for managing staff access and recovering records',
    ],
    technologies: [],
    estimatedTimeline: '12 - 20 weeks',
    order: 6,
    isFeatured: true,
    status: 'active',
    seo: {
      metaTitle: 'Custom Software for Daily Operations | Veyroo Tech',
      metaDescription:
        'Replace duplicate data entry and missed approvals with a shared system for orders, stock, staff requests or other daily tasks.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}service-ui-ux-design-systems`,
    name: 'Website and App Design',
    slug: 'ui-ux-design-systems',
    tagline: 'Make it easier for people to find what they need.',
    shortDescription:
      'See how your website or app will look and feel before you build it. Try out key steps such as booking a visit or completing a purchase.',
    description:
      'If people leave halfway through an order, the next step may be hard to find. We watch how people use the screens, simplify the wording and try a clearer layout. You can click through the proposed design and request changes before development begins.',
    icon: 'Palette',
    coverImage:
      'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1200&q=80',
    category: 'design',
    features: [
      'A review of where visitors get stuck',
      'Page layouts for phones and computers',
      'Clickable screens to try with users',
      'Checks for readable text and clear buttons',
    ],
    deliverables: [
      'A clickable preview of the main screens',
      'Editable designs for your website or app',
      'A guide to colors, buttons and layouts for future pages',
    ],
    technologies: [],
    estimatedTimeline: '3 - 6 weeks',
    order: 7,
    isFeatured: false,
    status: 'active',
    seo: {
      metaTitle: 'Website and App Design | Veyroo Tech',
      metaDescription:
        'See how your website or app will look and feel before you build it. Try out key steps such as booking a visit or completing a purchase.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}service-technical-consulting-architecture`,
    name: 'Software Review and Advice',
    slug: 'technical-consulting-architecture',
    tagline: 'Decide what to fix first and what can wait.',
    shortDescription:
      'Get a second opinion on slow software, rising costs or a proposed upgrade. We explain your options, likely effort and trade-offs.',
    description:
      'You may have been told to replace a system that still works for much of your team. We ask what is getting in the way, review the software and compare repairs with replacement. We explain how each option could affect daily work so you can decide what is worth paying for.',
    icon: 'Compass',
    coverImage:
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80',
    category: 'consulting',
    features: [
      'A review of the problems your team sees',
      'Checks for slow screens and access risks',
      'A comparison of repair and replacement options',
      'A list of changes in order of priority',
    ],
    deliverables: [
      'A written review in everyday language',
      'Recommended next steps with effort estimates',
      'A meeting to discuss the options and answer your questions',
    ],
    technologies: [],
    estimatedTimeline: '1 - 2 weeks',
    order: 8,
    isFeatured: false,
    status: 'active',
    seo: {
      metaTitle: 'Software Review and Advice | Veyroo Tech',
      metaDescription:
        'Get a second opinion on slow software, rising costs or a proposed upgrade. We explain your options, likely effort and trade-offs.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}service-enterprise-cloud-kubernetes-training`,
    name: 'Team Training on Keeping Websites Online',
    slug: 'enterprise-cloud-kubernetes-training',
    tagline: 'Practice handling outages before they affect customers.',
    shortDescription:
      'Your technical team learns to spot problems, handle busy periods and restore a website after a failed update.',
    description:
      'What should your team do if a new release stops customers from placing orders? In a practice environment, staff learn to read warning signs, undo an update and restore service. They repeat the steps together without interrupting the live site.',
    icon: 'BookOpen',
    coverImage:
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
    category: 'training',
    features: [
      'Practice responding to a sudden rise in visitors',
      'Spot the warning signs of an outage',
      'Undo an update that causes problems',
      'Agree who does what during an incident',
    ],
    deliverables: [
      'Practice exercises your team can repeat',
      'Reusable checklists for updates and recovery',
      'Feedback on the team’s response and follow-up office hours for 30 days',
    ],
    technologies: [],
    estimatedTimeline: '2 - 4 weeks (Part-time or Intensive)',
    order: 9,
    isFeatured: true,
    status: 'active',
    seo: {
      metaTitle: 'Team Training on Keeping Websites Online | Veyroo Tech',
      metaDescription:
        'Your technical team learns to spot problems, handle busy periods and restore a website after a failed update.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}service-production-genai-llm-workshop`,
    name: 'Team Training on Building AI Assistants',
    slug: 'production-genai-llm-workshop',
    tagline: 'Teach your team to check the answers an AI gives.',
    shortDescription:
      'Your developers build a practice assistant that uses company documents, then test how it handles unclear questions and missing information.',
    description:
      'A customer asks whether a purchase qualifies for a refund. Can the assistant find the right policy and explain its answer? Your developers practice building that example, checking the source and flagging questions that need a person. They also learn how to limit costs and protect private information.',
    icon: 'Sparkles',
    coverImage:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
    category: 'training',
    features: [
      'Find answers in approved documents',
      'Test replies against known examples',
      'Handle questions with no reliable answer',
      'Track costs and keep private details out of replies',
    ],
    deliverables: [
      'A working example assistant for practice',
      'A set of questions and checks for reviewing answers',
      'Guidelines for handling sensitive information',
    ],
    technologies: [],
    estimatedTimeline: '2 - 3 weeks',
    order: 10,
    isFeatured: true,
    status: 'active',
    seo: {
      metaTitle: 'Team Training on Building AI Assistants | Veyroo Tech',
      metaDescription:
        'Your developers build a practice assistant that uses company documents, then test how it handles unclear questions and missing information.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}service-distributed-systems-bootcamp`,
    name: 'Team Training on Linking Business Systems',
    slug: 'distributed-systems-bootcamp',
    tagline: 'Keep orders moving when connected systems fail.',
    shortDescription:
      'Your developers practice passing information between systems without losing work or processing the same request twice.',
    description:
      'A customer pays for an order while the warehouse system is offline. What happens next? Your team builds a practice order process that saves the request and tries again later. They learn to trace each step and check that the warehouse receives the order only once.',
    icon: 'Layers',
    coverImage:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
    category: 'training',
    features: [
      'Follow an order across connected systems',
      'Save work during an interruption',
      'Retry failed tasks without creating duplicates',
      'Find the step where a request stopped',
    ],
    deliverables: [
      'A working example of connected systems sharing tasks',
      'Practice exercises for finding and fixing failures',
      'A summary of lessons and next steps for the team',
    ],
    technologies: [],
    estimatedTimeline: '2 weeks intensive',
    order: 11,
    isFeatured: false,
    status: 'active',
    seo: {
      metaTitle: 'Team Training on Linking Business Systems | Veyroo Tech',
      metaDescription:
        'Your developers practice passing information between systems without losing work or processing the same request twice.',
    },
  },
];

export function filterFallbackServices(filter: FilterServicesDto = {}) {
  let list = [...FALLBACK_SERVICES];

  if (filter.category) {
    list = list.filter((item) => item.category === filter.category);
  }
  if (filter.status) {
    list = list.filter((item) => item.status === filter.status);
  }
  if (filter.isFeatured !== undefined) {
    list = list.filter((item) => item.isFeatured === filter.isFeatured);
  }
  if (filter.search?.trim()) {
    const q = filter.search.trim().toLowerCase();
    list = list.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q),
    );
  }

  if (filter.sortBy === 'name') {
    const dir = filter.sortOrder === 'desc' ? -1 : 1;
    list.sort((a, b) => dir * a.name.localeCompare(b.name));
  } else {
    list.sort((a, b) => a.order - b.order);
  }

  const total = list.length;
  const page = Math.max(1, filter.page ?? 1);
  const limit = Math.max(1, filter.limit ?? (total || 20));
  const start = (page - 1) * limit;
  const services = list.slice(start, start + limit);

  return {
    services,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function findFallbackServiceBySlug(slug?: string): ServiceEntity | undefined {
  if (!slug) return undefined;
  return FALLBACK_SERVICES.find((item) => item.slug === slug);
}
