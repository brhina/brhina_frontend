import { FALLBACK_ID_PREFIX } from '@/core/cache/fallback.utils';
import { ConsultationEntity } from './entities/consultation.entity';
import { ConsultationStatus } from './enums/consultation-status.enum';
import { ConsultationType } from './enums/consultation-type.enum';
import { DeliveryFormat } from './enums/delivery-format.enum';
import { MeetingType } from './enums/meeting-type.enum';
import type { FilterConsultationsDto } from '../infrastructure/consultations.dto';

const FALLBACK_CONSULTATION_SERVICE_SLUGS: Record<string, readonly string[]> = {
  [`${FALLBACK_ID_PREFIX}consult-cloud-architecture`]: [
    'cloud-architecture-devops',
    'full-stack-web-apps',
  ],
  [`${FALLBACK_ID_PREFIX}consult-fintech-ledger`]: [
    'custom-enterprise-software',
    'cloud-architecture-devops',
  ],
  [`${FALLBACK_ID_PREFIX}consult-healthcare-fhir`]: [
    'custom-enterprise-software',
    'cloud-architecture-devops',
  ],
  [`${FALLBACK_ID_PREFIX}consult-ai-telemetry`]: [
    'ai-intelligent-automation',
    'cloud-architecture-devops',
  ],
  [`${FALLBACK_ID_PREFIX}training-k8s-masterclass`]: [
    'enterprise-cloud-kubernetes-training',
    'cloud-architecture-devops',
  ],
  [`${FALLBACK_ID_PREFIX}training-genai-llm`]: [
    'production-genai-llm-workshop',
    'ai-intelligent-automation',
  ],
  [`${FALLBACK_ID_PREFIX}training-dist-systems`]: [
    'distributed-systems-bootcamp',
    'custom-enterprise-software',
  ],
};

/**
 * Exact 7 parent offerings from `brhina_backend/database/seeds/master.seed.js`,
 * stripped of dates, budget/pricing, tags, internal notes, and private links
 * for fast public fallback display.
 */
export const FALLBACK_CONSULTATIONS: readonly ConsultationEntity[] = [
  new ConsultationEntity({
    id: `${FALLBACK_ID_PREFIX}consult-cloud-architecture`,
    title: 'Cloud & Fleet Telematics Architecture Discovery',
    instructor: 'Principal Systems Architect',
    durationMinutes: 45,
    maxCapacity: 5,
    projectDescription:
      '1-on-1 architecture discovery session covering global cloud infrastructure, real-time dispatch telemetry, and high-availability system design.',
    serviceInterest: [],
    type: ConsultationType.CONSULTATION,
    attendeesCount: 1,
    preferredTime: '15:00 UTC',
    timezone: 'America/Los_Angeles',
    meetingType: MeetingType.VIDEO,
    status: ConsultationStatus.SCHEDULED,
  }),
  new ConsultationEntity({
    id: `${FALLBACK_ID_PREFIX}consult-fintech-ledger`,
    title: 'FinTech Core Ledger & Microservices Audit',
    instructor: 'Lead Financial Systems Architect',
    durationMinutes: 60,
    maxCapacity: 5,
    projectDescription:
      'Executive technical review for payment ledgers, event-driven microservices transitions, and PCI/SOC2 compliance boundaries.',
    serviceInterest: [],
    type: ConsultationType.CONSULTATION,
    attendeesCount: 1,
    preferredTime: '10:00 UTC',
    timezone: 'Europe/London',
    meetingType: MeetingType.VIDEO,
    status: ConsultationStatus.SCHEDULED,
  }),
  new ConsultationEntity({
    id: `${FALLBACK_ID_PREFIX}consult-healthcare-fhir`,
    title: 'Healthcare Cloud & Zero-Trust Interoperability Advisory',
    instructor: 'Security & Compliance Lead',
    durationMinutes: 45,
    maxCapacity: 4,
    projectDescription:
      'HIPAA-compliant cloud modernization, zero-trust patient data security, and FHIR interoperability advisory.',
    serviceInterest: [],
    type: ConsultationType.CONSULTATION,
    attendeesCount: 1,
    preferredTime: '16:00 UTC',
    timezone: 'America/New_York',
    meetingType: MeetingType.VIDEO,
    status: ConsultationStatus.SCHEDULED,
  }),
  new ConsultationEntity({
    id: `${FALLBACK_ID_PREFIX}consult-ai-telemetry`,
    title: 'AI Pipeline & Edge Telemetry Architecture Session',
    instructor: 'Head of AI Engineering',
    durationMinutes: 60,
    maxCapacity: 5,
    projectDescription:
      'High-scale AI inference pipelines, RAG search architecture, and IoT edge ingestion for connected telemetry streaming.',
    serviceInterest: [],
    type: ConsultationType.CONSULTATION,
    attendeesCount: 1,
    preferredTime: '11:00 UTC',
    timezone: 'Asia/Dubai',
    meetingType: MeetingType.VIDEO,
    status: ConsultationStatus.SCHEDULED,
  }),
  new ConsultationEntity({
    id: `${FALLBACK_ID_PREFIX}training-k8s-masterclass`,
    title: 'Team Training on Keeping Websites Online',
    trainingTopic: 'Team Training on Keeping Websites Online',
    instructor: 'Staff Kubernetes Architect',
    durationMinutes: 240,
    maxCapacity: 30,
    projectDescription:
      'Corporate engineering team upskilling on production Kubernetes, ArgoCD GitOps, and high-availability multi-region cluster architecture.',
    serviceInterest: [],
    type: ConsultationType.TRAINING,
    attendeesCount: 18,
    deliveryFormat: DeliveryFormat.VIRTUAL_INTERACTIVE,
    preferredTime: '14:00 UTC',
    timezone: 'America/New_York',
    meetingType: MeetingType.VIDEO,
    status: ConsultationStatus.SCHEDULED,
  }),
  new ConsultationEntity({
    id: `${FALLBACK_ID_PREFIX}training-genai-llm`,
    title: 'Team Training on Building AI Assistants',
    trainingTopic: 'Team Training on Building AI Assistants',
    instructor: 'Principal ML Systems Engineer',
    durationMinutes: 180,
    maxCapacity: 25,
    projectDescription:
      'Hands-on engineering workshop: Building production-grade RAG systems with vector databases (pgvector/Qdrant), LLM latency optimization, and agentic workflows.',
    serviceInterest: [],
    type: ConsultationType.TRAINING,
    attendeesCount: 12,
    deliveryFormat: DeliveryFormat.VIRTUAL_INTERACTIVE,
    preferredTime: '13:00 UTC',
    timezone: 'America/Chicago',
    meetingType: MeetingType.VIDEO,
    status: ConsultationStatus.SCHEDULED,
  }),
  new ConsultationEntity({
    id: `${FALLBACK_ID_PREFIX}training-dist-systems`,
    title: 'Team Training on Linking Business Systems',
    trainingTopic: 'Team Training on Linking Business Systems',
    instructor: 'Principal Distributed Systems Engineer',
    durationMinutes: 360,
    maxCapacity: 35,
    projectDescription:
      'Intensive corporate bootcamp on high-throughput event-driven microservices, Kafka streaming, CQRS, and transactional outbox patterns.',
    serviceInterest: [],
    type: ConsultationType.TRAINING,
    attendeesCount: 24,
    deliveryFormat: DeliveryFormat.HYBRID,
    preferredTime: '09:00 UTC',
    timezone: 'Africa/Addis_Ababa',
    meetingType: MeetingType.VIDEO,
    status: ConsultationStatus.SCHEDULED,
  }),
];

export function filterFallbackConsultations(filter: FilterConsultationsDto = {}) {
  let list = [...FALLBACK_CONSULTATIONS];

  if (filter.type) {
    list = list.filter((item) => item.type === filter.type);
  }
  if (filter.search?.trim()) {
    const q = filter.search.trim().toLowerCase();
    list = list.filter(
      (item) =>
        (item.title?.toLowerCase().includes(q) ?? false) ||
        (item.trainingTopic?.toLowerCase().includes(q) ?? false) ||
        item.projectDescription.toLowerCase().includes(q) ||
        (item.instructor?.toLowerCase().includes(q) ?? false),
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

export function findFallbackConsultationById(id?: string): ConsultationEntity | undefined {
  if (!id) return undefined;
  return FALLBACK_CONSULTATIONS.find((item) => item.id === id);
}

export function consultationMatchesServiceSlug(
  offering: ConsultationEntity,
  serviceSlug?: string,
): boolean {
  if (!serviceSlug) return false;
  if (offering.serviceInterest?.includes(serviceSlug)) return true;
  if (offering.id && FALLBACK_CONSULTATION_SERVICE_SLUGS[offering.id]) {
    return FALLBACK_CONSULTATION_SERVICE_SLUGS[offering.id].includes(serviceSlug);
  }
  return false;
}

export function getFallbackConsultationServiceInterest(offeringId?: string): string[] {
  if (!offeringId) return [];
  const slugs = FALLBACK_CONSULTATION_SERVICE_SLUGS[offeringId];
  return slugs ? [...slugs] : [];
}
