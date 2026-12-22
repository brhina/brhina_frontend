import { FALLBACK_ID_PREFIX } from '@/core/cache/fallback.utils';
import type { ProductEntity } from './entities/product.entity';
import type { FilterProductsDto } from '../infrastructure/products.dto';

function formatProductDescription(project: {
  summary: string;
  details: string[];
  highlights: string[];
  features: string[];
  outcome: string;
}): string {
  return [
    project.summary,
    ...project.details,
    `Key Highlights:\n${project.highlights.map((h) => `• ${h}`).join('\n')}`,
    `Core Capabilities:\n${project.features.map((f) => `• ${f}`).join('\n')}`,
    `Outcome:\n${project.outcome}`,
  ].join('\n\n');
}

/**
 * Exact seeded products from `brhina_backend/database/seeds/projects-catalog.data.js`,
 * stripped of pricing links and technical tag metadata for fast public fallback display.
 */
export const FALLBACK_PRODUCTS: readonly ProductEntity[] = [
  {
    id: `${FALLBACK_ID_PREFIX}product-cadence`,
    name: 'Cadence',
    slug: 'cadence',
    tagline: 'Enterprise SaaS & Project Management with Strategic OKRs & WorkOS AI',
    description: formatProductDescription({
      summary:
        'Cadence is a modern, full-stack, multi-tenant project and task management application designed for teams to streamline projects, align tasks with strategic OKRs, analyze dependencies, balance workloads, and automate administrative reports.',
      details: [
        'Cadence is engineered for modern organizations requiring multi-tenant data isolation, strict role-based access control (RBAC), and high-level strategic alignment. It connects daily task execution directly to organizational OKRs, featuring graph-based task dependency analysis (cycle detection via DFS traversal, critical path calculation, and bottleneck identification) and AI-driven WorkOS insights for real-time organizational health monitoring.',
        'The platform features an interactive drag-and-drop Kanban board (@dnd-kit) with team member reassignment, customizable list and table views, visual workload capacity tracking, automated Excel report exports (ExcelJS), and localized mobile payment processing via Ethio Telecom Telebirr API integration.',
      ],
      highlights: [
        'Multi-tenant architecture with strict organization data scoping (x-org-id header) and dual-tier RBAC (System & Org roles).',
        'Interactive @dnd-kit Kanban board with drag-and-drop state management and instant task reassignment onto team profiles.',
        'Strategic OKRs & goal tracking with task and project progress rollups across flexible timeframes.',
        'Advanced task dependency engine supporting Finish-Start, Start-Start, Finish-Finish rules, DFS cycle detection, critical path calculation, and bottleneck identification.',
        'WorkOS AI-powered organizational health monitoring, risk scoring, capacity utilization, and deep-work scheduling.',
        'Automated Excel report generator (.xlsx) via ExcelJS and localized Telebirr mobile payment integration (ETB) with USSD & QR checkout.',
      ],
      features: [
        'Multi-Tenant Scoping & Dual-Tier RBAC: Strict header-based org isolation, OrgSwitcher, email invitation workflows, and role permissions.',
        'Interactive Kanban & Flexible Layouts: Drag-and-drop board across 4 columns, list/table views with real-time filtering and sorting.',
        'Task Details & Subtasks: Stepper flow, due date presets, priority flags (Low to Critical), 0-10 impact scoring, and interactive todo checklists.',
        'Strategic OKR Goal Alignment: Link tasks and projects to goals to drive automatic progress rollups across weekly, monthly, and quarterly timeframes.',
        'Dependency Analytics Engine: Constraints support, DFS cycle detection, critical path analysis, and blocking bottleneck identification.',
        'WorkOS AI Insights: Org health classification (On Track, At Risk, Delayed, Critical), priority scoring, and deep-work focus time scheduling.',
        'Team Workload Management: Automatic member workload status (Idle to Overloaded) and effort vs. weekly capacity comparison.',
        'Reports & Automated Exports: Formatted Excel report exports (.xlsx) for Tasks, Projects, Users, and Goals with automated rule triggers.',
        'Telebirr Mobile Payment Integration: Localized ETB subscription processing, USSD (*806#) push payment, QR code verification, and PDF receipts.',
      ],
      outcome:
        'Delivered a robust, multi-tenant project management ecosystem that bridges strategic goal setting (OKRs) with operational task execution, automated dependency analysis, capacity balancing, and reporting.',
    }),
    screenshots: [
      '/projects/cadence/cadience-1.png',
      '/projects/cadence/cadience-2.png',
      '/projects/cadence/cadience-3.png',
      '/projects/cadence/cadience-4.png',
      '/projects/cadence/cadience-5.png',
      '/projects/cadence/cadience-6.png',
      '/projects/cadence/cadience-7.png',
    ],
    demoUrl: 'https://cadience-proj.onrender.com',
    category: 'saas',
    techStack: [],
    status: 'live',
    isFeatured: true,
    order: 1,
    launchedAt: '2026-03-01T00:00:00.000Z',
    seo: {
      metaTitle: 'Cadence — Enterprise SaaS & Project Management with Strategic OKRs & WorkOS AI | Veyroo Tech',
      metaDescription:
        'Cadence is a modern, full-stack, multi-tenant project and task management application designed for teams to streamline projects, align tasks with strategic OKRs, analyze dependencies, balance workloads, and automate administrative reports.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}product-estatepilot-ai`,
    name: 'EstatePilot AI',
    slug: 'estatepilot-ai',
    tagline: 'Enterprise PropTech Operations with HITL Guardrails & Conflict-Safe Scheduling',
    description: formatProductDescription({
      summary:
        'An enterprise-grade, multi-tenant AI operations platform that automates real estate workflows—transforming property inquiries into qualified leads, grounded recommendations, and conflict-safe viewing appointments under human agent supervision.',
      details: [
        'Engineered an enterprise multi-tenant solution to eliminate broker inquiry response latency and prevent the risks of unsupervised AI hallucinations, double-booking, and Fair Housing Act (FHA) violations.',
        'Architected a Clean Architecture (DDD) NestJS backend and React 19 Feature-Sliced Design (FSD) frontend, combining Google Gemini AI structured outputs with deterministic policy guardrails and pgvector semantic retrieval.',
        'Implemented a Human-in-the-Loop (HITL) approval gate where licensed brokers review and modify AI-drafted responses before dispatch, backed by atomic PostgreSQL temporal exclusion constraints to mathematically prevent scheduling conflicts.',
      ],
      highlights: [
        'Human-in-the-Loop AI Approval Gate: Licensed agents review, edit, and authorize AI-generated client responses and follow-ups before dispatch.',
        'Deterministic 5-Pillar Matching Engine: Transparent mathematical scoring (Location 30%, Budget 30%, Type 20%, Amenities 10%, Freshness 10%) with trade-off analysis.',
        'Conflict-Safe Viewing Scheduler: Atomic double-booking prevention backed by PostgreSQL btree_gist temporal exclusion constraints and Google Calendar sync.',
        'Hybrid Semantic & RAG Search: Fast vector similarity search with pgvector alongside full-text keyword indexing across property portfolios.',
        'Cloud-Native Automated CI/CD: Multi-stage Dockerized containers deployed to Google Cloud Run via GitHub Actions with keyless Workload Identity Federation (WIF).',
      ],
      features: [
        'Multi-tenant organization architecture with granular RBAC (Owners, Brokers, Agents, Property Managers).',
        'Omnichannel lead capture and qualification pipeline with automated inquiry classification and stage tracking.',
        'Property portfolio management with spatial indexing, rich metadata, and media gallery handling.',
        'Deterministic 5-pillar buyer-to-property recommendation engine with explainable trade-off cards.',
        'Human-supervised approvals command center for reviewing AI outreach, quiet hours, and compliance flags.',
        'Regulatory Compliance Guardian with an automated pre-dispatch Fair Housing Act (FHA) linter.',
        'Conflict-resistant viewing appointment calendar with calendar synchronization and automated notifications.',
        'Executive analytics dashboards tracking lead velocity, pipeline conversion funnels, and agent response metrics.',
      ],
      outcome:
        'Eliminated scheduling double-bookings via PostgreSQL temporal exclusion locks, accelerated inquiry response cycles through AI draft generation, and ensured 100% pre-dispatch Fair Housing compliance across multi-agent brokerages.',
    }),
    screenshots: [
      '/projects/estatepilot/estatedashboard.png',
      '/projects/estatepilot/estatecontrol.png',
      '/projects/estatepilot/estateleadetail.png',
      '/projects/estatepilot/estateleadmatch.png',
      '/projects/estatepilot/estateleads.png',
      '/projects/estatepilot/estateproperty.png',
    ],
    category: 'saas',
    techStack: [],
    status: 'live',
    isFeatured: true,
    order: 2,
    launchedAt: '2025-11-15T00:00:00.000Z',
    seo: {
      metaTitle: 'EstatePilot AI — Enterprise PropTech Operations with HITL Guardrails & Conflict-Safe Scheduling | Veyroo Tech',
      metaDescription:
        'An enterprise-grade, multi-tenant AI operations platform that automates real estate workflows—transforming property inquiries into qualified leads, grounded recommendations, and conflict-safe viewing appointments under human agent supervision.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}product-datacollector`,
    name: 'DataCollector',
    slug: 'datacollector',
    tagline: 'Multi-Domain Intake, Real-Time SSE Streaming & Privacy-First AI Synthesis',
    description: formatProductDescription({
      summary:
        'An enterprise data collection and cognitive intelligence platform that transforms multi-domain forms—surveys, inspections, registrations, feedback, and applications—into automated executive decisions and visual analytics using LLMs, real-time SSE streaming, and strict concurrency controls.',
      details: [
        'Engineered an end-to-end data intake platform supporting 6 collector categories (surveys, QA audits/inspections, event registrations, customer feedback, and candidate applications) with 10+ dynamic question types.',
        'Implemented an Autonomous AI Decision Engine (Gemini / OpenAI / Heuristic fallback) that performs multi-dimensional semantic synthesis across quantitative metrics and open-ended qualitative responses, outputting category-specific verdicts, risk matrices, confidence scoring, and prioritized action roadmaps.',
        'Integrated real-time Server-Sent Events (SSE) streaming for multi-stage AI reasoning states, an interactive "Chat with this Data" drawer for natural language dataset queries, and a Human-in-the-Loop (HITL) governance workflow for manual decision overrides.',
        'Built an automated PII redaction pipeline to sanitize names, emails, and phone numbers before LLM ingestion, paired with a hierarchical Map-Reduce summarization engine for large-scale response sets.',
        'Guaranteed zero duplicate submissions under high concurrency using MongoDB compound unique indexes ({ surveyId: 1, respondentEmail: 1 }) and pre-flight eligibility verification endpoints with HTTP 409 conflict resolution.',
      ],
      highlights: [
        'Autonomous AI Decision Engine with category-specific verdicts, confidence gauges, and risk matrices.',
        'Real-time Server-Sent Events (SSE) streaming & conversational "Chat with this Data" assistant.',
        'Zero-duplicate submission guarantee via MongoDB compound unique indexing and pre-flight eligibility checks.',
        'Privacy-first PII sanitization pipeline with hierarchical Map-Reduce summarization.',
        'Interactive Recharts analytics dashboards and streaming CSV/JSON export pipelines.',
      ],
      features: [
        'Multi-domain collector engine supporting 6 categories and 10+ question types (Likert/Rating, Checkboxes, Dropdowns, Date, Phone, etc.).',
        'Cognitive AI synthesis combining structured distributions with open-ended thematic clustering and sentiment analysis.',
        'Human-in-the-Loop (HITL) review workflow for auditing and overriding AI-generated verdicts.',
        'Conversational data drawer allowing admins to run natural language queries directly against respondent data.',
        'Race-condition-proof response collection with email verification and pre-flight eligibility API.',
        'Visual analytics dashboard with dynamic Recharts distribution graphs, raw submission tables, and instant CSV/JSON exports.',
        'End-to-end type safety and defense-in-depth security with Zod schema validation, JWT auth, RBAC, Helmet, and rate limiting.',
      ],
      outcome:
        'Eliminated the manual review bottleneck by condensing hours of qualitative synthesis into instant, evidence-backed domain verdicts while maintaining zero duplicate records and strict PII compliance.',
    }),
    screenshots: [
      '/projects/datacollector/dataaintelligence.png',
      '/projects/datacollector/datacollector.png',
      '/projects/datacollector/datacreate.png',
      '/projects/datacollector/dataintellig.png',
      '/projects/datacollector/dataquestion.png',
    ],
    category: 'saas',
    techStack: [],
    status: 'live',
    isFeatured: true,
    order: 3,
    launchedAt: '2024-11-10T00:00:00.000Z',
    seo: {
      metaTitle: 'DataCollector — Multi-Domain Intake, Real-Time SSE Streaming & Privacy-First AI Synthesis | Veyroo Tech',
      metaDescription:
        'An enterprise data collection and cognitive intelligence platform that transforms multi-domain forms—surveys, inspections, registrations, feedback, and applications—into automated executive decisions and visual analytics using LLMs, real-time SSE streaming, and strict concurrency controls.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}product-restaurant-management-platform`,
    name: 'Restaurant Management Platform',
    slug: 'restaurant-management-platform',
    tagline: 'Unified Hospitality Suite for Ordering, Inventory, Delivery Dispatch & BI',
    description: formatProductDescription({
      summary:
        'A comprehensive restaurant management platform that unifies ordering, reservations, inventory, delivery, analytics, and business operations into a single scalable system.',
      details: [
        'Designed and developed a production-ready platform that consolidates restaurant operations, eliminating the need for multiple disconnected systems.',
        'Built dedicated portals for customers, restaurant staff, administrators, and delivery drivers with role-based access control and real-time communication.',
        'Implemented operational and financial analytics to help restaurant owners monitor revenue, costs, inventory, supplier spending, and overall business performance.',
      ],
      highlights: [
        'Unified order, reservation, inventory, and delivery management.',
        'Real-time order tracking, notifications, and driver dispatch system.',
        'Advanced business intelligence dashboards for operational insights.',
        'Scalable architecture built for multi-location restaurant operations.',
      ],
      features: [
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
      ],
      outcome:
        'Delivered an end-to-end hospitality management solution capable of supporting restaurants, delivery businesses, and hospitality groups with centralized operations, real-time workflows, and data-driven decision making.',
    }),
    screenshots: [
      '/projects/restaurant/menu-restaurant.png',
      '/projects/restaurant/orders-restaurant.png',
      '/projects/restaurant/myorders-restaurant.png',
      '/projects/restaurant/inventory-restaurant.png',
      '/projects/restaurant/mobile-menu-restaurant.png',
      '/projects/restaurant/analytics-restaurant.png',
      '/projects/restaurant/delivery-restaurant.png',
      '/projects/restaurant/mobile-order-restaurant.png',
    ],
    category: 'saas',
    techStack: [],
    status: 'live',
    isFeatured: true,
    order: 4,
    launchedAt: '2025-10-01T00:00:00.000Z',
    seo: {
      metaTitle: 'Restaurant Management Platform — Unified Hospitality Suite for Ordering, Inventory, Delivery Dispatch & BI | Veyroo Tech',
      metaDescription:
        'A comprehensive restaurant management platform that unifies ordering, reservations, inventory, delivery, analytics, and business operations into a single scalable system.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}product-hr-management-system`,
    name: 'HR Management System',
    slug: 'hr-management-system',
    tagline: 'Unified Workforce Workspace for Employees, Recruitment & Attendance',
    description: formatProductDescription({
      summary:
        'A HR management system for managing Employees, Recruitment, and Attendance.',
      details: [
        'The HR system brings multiple operational modules into one admin-focused workspace, reducing the need to jump between isolated tools for recruitment, attendance, and employee administration.',
        'The UI was organized to support routine HR work with dashboards, module separation, and data views that make ongoing team management easier to monitor.',
      ],
      highlights: [
        'Employee, recruitment, and attendance workflows in one system.',
        'Server-state and local-state architecture using TanStack Query and Zustand.',
        'Relational backend modeling with Prisma and PostgreSQL.',
      ],
      features: [
        'Employee profile and record management workflows.',
        'Recruitment pipeline views for candidates and job posts.',
        'Attendance and leave tracking with operational dashboards.',
        'Admin-side control for day-to-day HR processes.',
      ],
      outcome:
        'Organized day-to-day HR operations into a single dashboard experience with admin controls, analytics, and workflow visibility.',
    }),
    screenshots: [
      '/projects/hr/empanaly.png',
      '/projects/hr/hrattendance.png',
      '/projects/hr/hrleave.png',
      '/projects/hr/hrcandidate.png',
      '/projects/hr/hradmin.png',
      '/projects/hr/hratte.png',
      '/projects/hr/hrjobp.png',
    ],
    category: 'saas',
    techStack: [],
    status: 'beta',
    isFeatured: false,
    order: 5,
    launchedAt: '2025-08-15T00:00:00.000Z',
    seo: {
      metaTitle: 'HR Management System — Unified Workforce Workspace for Employees, Recruitment & Attendance | Veyroo Tech',
      metaDescription:
        'A HR management system for managing Employees, Recruitment, and Attendance.',
    },
  },
  {
    id: `${FALLBACK_ID_PREFIX}product-dertogada-communication-platform`,
    name: 'Dertogada Communication Platform',
    slug: 'dertogada-communication-platform',
    tagline: 'Peer-to-Peer WebRTC Video, Audio, Live Chat & Screen-Sharing Workspace',
    description: formatProductDescription({
      summary:
        'A communication platform for live video, audio, chat, and screen sharing built around peer-to-peer WebRTC sessions.',
      details: [
        'This project was designed as a unified communication workspace where video meetings, direct chat, and screen sharing feel like part of one continuous workflow rather than separate tools.',
        'The focus was on realtime reliability, low-friction interaction, and an interface that keeps the most important meeting controls immediately available during active sessions.',
      ],
      highlights: [
        'Peer-to-peer video and audio sessions powered by WebRTC.',
        'Realtime chat and signaling flows with Socket.io.',
        'Screen sharing support for meetings, demos, and remote collaboration.',
      ],
      features: [
        'Multi-step call setup and join flow for participants.',
        'Realtime chat running alongside active meeting sessions.',
        'Screen-sharing support for demos and collaborative review.',
        'Persistent meeting-oriented layout for media and controls.',
      ],
      outcome:
        'Designed for low-latency collaboration flows where calling, messaging, and screen sharing needed to feel immediate and stable.',
    }),
    screenshots: [
      '/projects/dertogada/dertofeed.png',
      '/projects/dertogada/dertogada-1.png',
      '/projects/dertogada/dertogada-2.png',
      '/projects/dertogada/dertogada-3.png',
      '/projects/dertogada/dertogada-5.png',
      '/projects/dertogada/dertogada-4.png',
    ],
    category: 'saas',
    techStack: [],
    status: 'beta',
    isFeatured: false,
    order: 6,
    launchedAt: '2025-06-01T00:00:00.000Z',
    seo: {
      metaTitle: 'Dertogada Communication Platform — Peer-to-Peer WebRTC Video, Audio, Live Chat & Screen-Sharing Workspace | Veyroo Tech',
      metaDescription:
        'A communication platform for live video, audio, chat, and screen sharing built around peer-to-peer WebRTC sessions.',
    },
  },
];

export function filterFallbackProducts(filter: FilterProductsDto = {}) {
  let list = [...FALLBACK_PRODUCTS];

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
  const products = list.slice(start, start + limit);

  return {
    products,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function findFallbackProductBySlug(slug?: string): ProductEntity | undefined {
  if (!slug) return undefined;
  return FALLBACK_PRODUCTS.find((item) => item.slug === slug);
}
