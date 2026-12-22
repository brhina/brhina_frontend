import { FALLBACK_ID_PREFIX } from '@/core/cache/fallback.utils';
import { CaseStudyStatus } from './enums/case-study-status.enum';
import type { CaseStudyEntity } from './entities/case-study.entity';
import type { FilterCaseStudiesDto } from '../infrastructure/case-studies.dto';

/**
 * Exact seeded case studies from `brhina_backend/database/seeds/projects-catalog.data.js`,
 * stripped of technical tag metadata for fast public fallback display.
 */
export const FALLBACK_CASE_STUDIES: readonly CaseStudyEntity[] = [
  {
    id: `${FALLBACK_ID_PREFIX}case-study-cadence`,
    title: 'Cadence: Enterprise SaaS & Project Management with Strategic OKRs & WorkOS AI',
    slug: 'cadence-multi-tenant-okr-project-management',
    client: 'Veyroo Product Suite',
    clientIndustry: 'saas',
    clientSize: 'Multi-Tenant Organizations',
    summary:
      'Cadence is a modern, full-stack, multi-tenant project and task management application designed for teams to streamline projects, align tasks with strategic OKRs, analyze dependencies, balance workloads, and automate administrative reports.',
    challenge:
      'Modern distributed organizations struggle to keep daily operational task boards connected to strategic OKRs while enforcing strict multi-tenant data isolation, preventing dependency deadlocks, and monitoring team workload balance.',
    approach:
      'Architected strict header-scoped multi-tenancy (x-org-id) with dual-tier RBAC, coupled with a DFS dependency graph analyzer, WorkOS AI organizational health scoring, @dnd-kit Kanban workflows, and localized Telebirr ETB billing.',
    solution: [
      'Cadence is engineered for modern organizations requiring multi-tenant data isolation, strict role-based access control (RBAC), and high-level strategic alignment. It connects daily task execution directly to organizational OKRs, featuring graph-based task dependency analysis (cycle detection via DFS traversal, critical path calculation, and bottleneck identification) and AI-driven WorkOS insights for real-time organizational health monitoring.',
      'The platform features an interactive drag-and-drop Kanban board (@dnd-kit) with team member reassignment, customizable list and table views, visual workload capacity tracking, automated Excel report exports (ExcelJS), and localized mobile payment processing via Ethio Telecom Telebirr API integration.',
      `Core Features Delivered:\n${[
        'Multi-Tenant Scoping & Dual-Tier RBAC: Strict header-based org isolation, OrgSwitcher, email invitation workflows, and role permissions.',
        'Interactive Kanban & Flexible Layouts: Drag-and-drop board across 4 columns, list/table views with real-time filtering and sorting.',
        'Task Details & Subtasks: Stepper flow, due date presets, priority flags (Low to Critical), 0-10 impact scoring, and interactive todo checklists.',
        'Strategic OKR Goal Alignment: Link tasks and projects to goals to drive automatic progress rollups across weekly, monthly, and quarterly timeframes.',
        'Dependency Analytics Engine: Constraints support, DFS cycle detection, critical path analysis, and blocking bottleneck identification.',
        'WorkOS AI Insights: Org health classification (On Track, At Risk, Delayed, Critical), priority scoring, and deep-work focus time scheduling.',
        'Team Workload Management: Automatic member workload status (Idle to Overloaded) and effort vs. weekly capacity comparison.',
        'Reports & Automated Exports: Formatted Excel report exports (.xlsx) for Tasks, Projects, Users, and Goals with automated rule triggers.',
        'Telebirr Mobile Payment Integration: Localized ETB subscription processing, USSD (*806#) push payment, QR code verification, and PDF receipts.',
      ]
        .map((f) => `• ${f}`)
        .join('\n')}`,
    ].join('\n\n'),
    results:
      'Delivered a robust, multi-tenant project management ecosystem that bridges strategic goal setting (OKRs) with operational task execution, automated dependency analysis, capacity balancing, and reporting.',
    coverImage: '/projects/cadence/cadience-1.png',
    images: [
      '/projects/cadence/cadience-2.png',
      '/projects/cadence/cadience-3.png',
      '/projects/cadence/cadience-4.png',
      '/projects/cadence/cadience-5.png',
    ],
    technologies: [],
    servicesUsed: [
      'SaaS Product Engineering',
      'Full-Stack Web App Engineering',
      'AI & Intelligent Automation',
    ],
    duration: '12 weeks',
    downloadable: false,
    isFeatured: true,
    status: CaseStudyStatus.PUBLISHED,
    metrics: [
      {
        label: 'Tenancy Model',
        value: '2-Tier RBAC',
        description: 'Strict x-org-id scoping across System & Organization roles',
      },
      {
        label: 'Dependency Graph',
        value: 'DFS + CP',
        description: 'FS/SS/FF constraint rules, cycle detection & critical path',
      },
      {
        label: 'Local Billing',
        value: 'Telebirr ETB',
        description: 'USSD (*806#) push checkout, QR verification & PDF receipts',
      },
    ],
    publishedAt: '2026-03-01T00:00:00.000Z',
    seo: {
      metaTitle: 'Cadence Case Study | Veyroo Tech',
      metaDescription:
        'Cadence is a modern, full-stack, multi-tenant project and task management application designed for teams to streamline projects, align tasks with strategic OKRs, analyze dependencies, balance workloads, and automate administrative reports.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}case-study-estatepilot-ai`,
    title: 'EstatePilot AI: Enterprise PropTech Operations with HITL Guardrails & Conflict-Safe Scheduling',
    slug: 'estatepilot-ai-real-estate-operations',
    client: 'Enterprise PropTech Operations',
    clientIndustry: 'proptech',
    clientSize: 'Multi-Tenant Brokerages',
    summary:
      'An enterprise-grade, multi-tenant AI operations platform that automates real estate workflows—transforming property inquiries into qualified leads, grounded recommendations, and conflict-safe viewing appointments under human agent supervision.',
    challenge:
      'Real estate brokerages face high inquiry response latency while autonomous LLM chatbots introduce unacceptable risks: property hallucinations, viewing double-bookings, and Fair Housing Act (FHA) compliance violations.',
    approach:
      'Combined Clean Architecture (DDD) in NestJS 11 and React 19 Feature-Sliced Design (FSD) with Google Gemini structured outputs, pgvector hybrid retrieval, a deterministic 5-pillar scoring engine, pre-dispatch FHA linting, and PostgreSQL btree_gist exclusion constraints.',
    solution: [
      'Engineered an enterprise multi-tenant solution to eliminate broker inquiry response latency and prevent the risks of unsupervised AI hallucinations, double-booking, and Fair Housing Act (FHA) violations.',
      'Architected a Clean Architecture (DDD) NestJS backend and React 19 Feature-Sliced Design (FSD) frontend, combining Google Gemini AI structured outputs with deterministic policy guardrails and pgvector semantic retrieval.',
      'Implemented a Human-in-the-Loop (HITL) approval gate where licensed brokers review and modify AI-drafted responses before dispatch, backed by atomic PostgreSQL temporal exclusion constraints to mathematically prevent scheduling conflicts.',
      `Core Features Delivered:\n${[
        'Multi-tenant organization architecture with granular RBAC (Owners, Brokers, Agents, Property Managers).',
        'Omnichannel lead capture and qualification pipeline with automated inquiry classification and stage tracking.',
        'Property portfolio management with spatial indexing, rich metadata, and media gallery handling.',
        'Deterministic 5-pillar buyer-to-property recommendation engine with explainable trade-off cards.',
        'Human-supervised approvals command center for reviewing AI outreach, quiet hours, and compliance flags.',
        'Regulatory Compliance Guardian with an automated pre-dispatch Fair Housing Act (FHA) linter.',
        'Conflict-resistant viewing appointment calendar with calendar synchronization and automated notifications.',
        'Executive analytics dashboards tracking lead velocity, pipeline conversion funnels, and agent response metrics.',
      ]
        .map((f) => `• ${f}`)
        .join('\n')}`,
    ].join('\n\n'),
    results:
      'Eliminated scheduling double-bookings via PostgreSQL temporal exclusion locks, accelerated inquiry response cycles through AI draft generation, and ensured 100% pre-dispatch Fair Housing compliance across multi-agent brokerages.',
    coverImage: '/projects/estatepilot/estatedashboard.png',
    images: [
      '/projects/estatepilot/estatecontrol.png',
      '/projects/estatepilot/estateleadetail.png',
      '/projects/estatepilot/estateleadmatch.png',
      '/projects/estatepilot/estateleads.png',
    ],
    technologies: [],
    servicesUsed: [
      'AI & Intelligent Automation',
      'SaaS Product Engineering',
      'Cloud Architecture & DevOps Automation',
    ],
    duration: '6 weeks',
    downloadable: false,
    isFeatured: true,
    status: CaseStudyStatus.PUBLISHED,
    metrics: [
      {
        label: 'Double-Bookings',
        value: '0',
        description: 'Mathematically prevented via PostgreSQL btree_gist exclusion locks',
      },
      {
        label: 'FHA Compliance',
        value: '100%',
        description: 'Pre-dispatch Fair Housing linter & Human-in-the-Loop approval gate',
      },
      {
        label: 'Match Scoring',
        value: '5-Pillar',
        description: 'Location 30%, Budget 30%, Type 20%, Amenities 10%, Freshness 10%',
      },
    ],
    publishedAt: '2025-11-15T00:00:00.000Z',
    seo: {
      metaTitle: 'EstatePilot AI Case Study | Veyroo Tech',
      metaDescription:
        'An enterprise-grade, multi-tenant AI operations platform that automates real estate workflows—transforming property inquiries into qualified leads, grounded recommendations, and conflict-safe viewing appointments under human agent supervision.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}case-study-datacollector`,
    title: 'DataCollector: Multi-Domain Intake, Real-Time SSE Streaming & Privacy-First AI Synthesis',
    slug: 'datacollector-ai-decision-engine',
    client: 'Enterprise Data & AI Systems',
    clientIndustry: 'analytics',
    clientSize: 'Enterprise Multi-Domain',
    summary:
      'An enterprise data collection and cognitive intelligence platform that transforms multi-domain forms—surveys, inspections, registrations, feedback, and applications—into automated executive decisions and visual analytics using LLMs, real-time SSE streaming, and strict concurrency controls.',
    challenge:
      'Manual synthesis of multi-domain quantitative and open-ended qualitative intake creates severe operational bottlenecks, while naive LLM pipelines risk exposing respondent PII and accepting duplicate submissions under concurrent traffic.',
    approach:
      'Built an automated PII redaction pipeline and hierarchical Map-Reduce summarizer feeding a Gemini/OpenAI/Heuristic decision engine with SSE streaming, paired with MongoDB compound unique indexing and HTTP 409 pre-flight conflict checks.',
    solution: [
      'Engineered an end-to-end data intake platform supporting 6 collector categories (surveys, QA audits/inspections, event registrations, customer feedback, and candidate applications) with 10+ dynamic question types.',
      'Implemented an Autonomous AI Decision Engine (Gemini / OpenAI / Heuristic fallback) that performs multi-dimensional semantic synthesis across quantitative metrics and open-ended qualitative responses, outputting category-specific verdicts, risk matrices, confidence scoring, and prioritized action roadmaps.',
      'Integrated real-time Server-Sent Events (SSE) streaming for multi-stage AI reasoning states, an interactive "Chat with this Data" drawer for natural language dataset queries, and a Human-in-the-Loop (HITL) governance workflow for manual decision overrides.',
      'Built an automated PII redaction pipeline to sanitize names, emails, and phone numbers before LLM ingestion, paired with a hierarchical Map-Reduce summarization engine for large-scale response sets.',
      'Guaranteed zero duplicate submissions under high concurrency using MongoDB compound unique indexes ({ surveyId: 1, respondentEmail: 1 }) and pre-flight eligibility verification endpoints with HTTP 409 conflict resolution.',
      `Core Features Delivered:\n${[
        'Multi-domain collector engine supporting 6 categories and 10+ question types (Likert/Rating, Checkboxes, Dropdowns, Date, Phone, etc.).',
        'Cognitive AI synthesis combining structured distributions with open-ended thematic clustering and sentiment analysis.',
        'Human-in-the-Loop (HITL) review workflow for auditing and overriding AI-generated verdicts.',
        'Conversational data drawer allowing admins to run natural language queries directly against respondent data.',
        'Race-condition-proof response collection with email verification and pre-flight eligibility API.',
        'Visual analytics dashboard with dynamic Recharts distribution graphs, raw submission tables, and instant CSV/JSON exports.',
        'End-to-end type safety and defense-in-depth security with Zod schema validation, JWT auth, RBAC, Helmet, and rate limiting.',
      ]
        .map((f) => `• ${f}`)
        .join('\n')}`,
    ].join('\n\n'),
    results:
      'Eliminated the manual review bottleneck by condensing hours of qualitative synthesis into instant, evidence-backed domain verdicts while maintaining zero duplicate records and strict PII compliance.',
    coverImage: '/projects/datacollector/dataaintelligence.png',
    images: [
      '/projects/datacollector/datacollector.png',
      '/projects/datacollector/datacreate.png',
      '/projects/datacollector/dataintellig.png',
      '/projects/datacollector/dataquestion.png',
    ],
    technologies: [],
    servicesUsed: ['AI & Intelligent Automation', 'Full-Stack Web App Engineering'],
    duration: '5 weeks',
    downloadable: false,
    isFeatured: true,
    status: CaseStudyStatus.PUBLISHED,
    metrics: [
      {
        label: 'Collector Modes',
        value: '6',
        description: 'Surveys, QA audits, registrations, feedback & applications',
      },
      {
        label: 'Question Types',
        value: '10+',
        description: 'Likert/Rating, checkboxes, dropdowns, date, phone & text',
      },
      {
        label: 'Duplicate Rate',
        value: '0%',
        description: 'MongoDB compound unique index + HTTP 409 pre-flight check',
      },
    ],
    publishedAt: '2024-11-10T00:00:00.000Z',
    seo: {
      metaTitle: 'DataCollector Case Study | Veyroo Tech',
      metaDescription:
        'An enterprise data collection and cognitive intelligence platform that transforms multi-domain forms—surveys, inspections, registrations, feedback, and applications—into automated executive decisions and visual analytics using LLMs, real-time SSE streaming, and strict concurrency controls.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}case-study-restaurant`,
    title: 'Restaurant Management Platform: Unified Hospitality Suite for Ordering, Inventory, Delivery Dispatch & BI',
    slug: 'restaurant-management-hospitality-platform',
    client: 'Hospitality & Delivery Operations',
    clientIndustry: 'hospitality',
    clientSize: 'Multi-Location Restaurants',
    summary:
      'A comprehensive restaurant management platform that unifies ordering, reservations, inventory, delivery, analytics, and business operations into a single scalable system.',
    challenge:
      'Restaurants and hospitality groups frequently rely on fragmented point solutions for dine-in orders, online delivery, table reservations, kitchen inventory, and financial reporting—causing stock drift and slow dispatch.',
    approach:
      'Engineered an integrated full-stack platform on React 19, Express, Prisma, and PostgreSQL with dedicated Customer, Staff, Admin, and Driver portals, Socket.io real-time order updates, Leaflet route tracking, stock ledger recipe costing, and Telebirr payment integration.',
    solution: [
      'Designed and developed a production-ready platform that consolidates restaurant operations, eliminating the need for multiple disconnected systems.',
      'Built dedicated portals for customers, restaurant staff, administrators, and delivery drivers with role-based access control and real-time communication.',
      'Implemented operational and financial analytics to help restaurant owners monitor revenue, costs, inventory, supplier spending, and overall business performance.',
      `Core Features Delivered:\n${[
        'Dine-in, pickup, and delivery order management.',
        'Table reservations and occupancy tracking.',
        'Real-time digital menu management.',
        'Customer, staff, admin, and driver portals.',
        'Live order tracking and notification system.',
        'Driver dispatch and delivery management.',
        'Inventory management with stock ledger.',
        'Supplier and purchase order management.',
        'Recipe costing and food cost analysis.',
        'Waste tracking and low-stock alerts.',
        'Telebirr payment integration.',
        'Revenue, profit, and inventory analytics dashboards.',
      ]
        .map((f) => `• ${f}`)
        .join('\n')}`,
    ].join('\n\n'),
    results:
      'Delivered an end-to-end hospitality management solution capable of supporting restaurants, delivery businesses, and hospitality groups with centralized operations, real-time workflows, and data-driven decision making.',
    coverImage: '/projects/restaurant/menu-restaurant.png',
    images: [
      '/projects/restaurant/orders-restaurant.png',
      '/projects/restaurant/myorders-restaurant.png',
      '/projects/restaurant/inventory-restaurant.png',
      '/projects/restaurant/mobile-menu-restaurant.png',
    ],
    technologies: [],
    servicesUsed: ['Custom Enterprise Software', 'Full-Stack Web App Engineering'],
    duration: '6+ months',
    downloadable: false,
    isFeatured: true,
    status: CaseStudyStatus.PUBLISHED,
    metrics: [
      {
        label: 'Dedicated Portals',
        value: '4',
        description: 'Customer, Restaurant Staff, Admin & Delivery Driver portals',
      },
      {
        label: 'Order Channels',
        value: '3 Modes',
        description: 'Unified dine-in, pickup & live driver-dispatched delivery',
      },
      {
        label: 'Engineering Span',
        value: '6+ Months',
        description: 'Production-ready with Telebirr payments & stock ledger',
      },
    ],
    publishedAt: '2025-10-01T00:00:00.000Z',
    seo: {
      metaTitle: 'Restaurant Management Platform Case Study | Veyroo Tech',
      metaDescription:
        'A comprehensive restaurant management platform that unifies ordering, reservations, inventory, delivery, analytics, and business operations into a single scalable system.',
    },
  },
];

export function filterFallbackCaseStudies(filter: FilterCaseStudiesDto = {}) {
  let list = [...FALLBACK_CASE_STUDIES];

  if (filter.industry) {
    const target = filter.industry.toLowerCase();
    list = list.filter((item) => item.clientIndustry.toLowerCase() === target);
  }
  if (filter.isFeatured !== undefined) {
    list = list.filter((item) => item.isFeatured === filter.isFeatured);
  }
  if (filter.search?.trim()) {
    const q = filter.search.trim().toLowerCase();
    list = list.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.client.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.challenge.toLowerCase().includes(q) ||
        item.results.toLowerCase().includes(q),
    );
  }

  const total = list.length;
  const page = Math.max(1, filter.page ?? 1);
  const limit = Math.max(1, filter.limit ?? (total || 20));
  const start = (page - 1) * limit;
  const items = list.slice(start, start + limit);

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function getFallbackFeaturedCaseStudies(): CaseStudyEntity[] {
  return FALLBACK_CASE_STUDIES.filter((item) => item.isFeatured);
}

export function findFallbackCaseStudyBySlug(slug?: string): CaseStudyEntity | undefined {
  if (!slug) return undefined;
  return FALLBACK_CASE_STUDIES.find((item) => item.slug === slug);
}
