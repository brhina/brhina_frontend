import { FALLBACK_ID_PREFIX } from '@/core/cache/fallback.utils';
import { TestimonialStatus } from './enums/testimonial-status.enum';
import type { TestimonialEntity } from './entities/testimonial.entity';
import type { FilterTestimonialsDto } from '../infrastructure/testimonials.dto';

/**
 * Exact seeded testimonials from `brhina_backend/database/seeds/master.seed.js`,
 * used for instant public display while database requests complete.
 */
export const FALLBACK_TESTIMONIALS: readonly TestimonialEntity[] = [
  {
    id: `${FALLBACK_ID_PREFIX}testimonial-david-sterling`,
    author: 'David Sterling',
    role: 'Chief Technology Officer',
    company: 'PaySwift Financial',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80',
    content:
      'Veyroo Tech transformed our payments engine from a bottleneck into a competitive advantage. Transaction throughput increased by 350% while latency plummeted under 40ms. Their engineering caliber is extraordinary.',
    rating: 5,
    isFeatured: true,
    isVerified: true,
    status: TestimonialStatus.APPROVED,
    order: 1,
    source: 'client_review',
    publishedAt: '2025-12-01T00:00:00.000Z',
  },
  {
    id: `${FALLBACK_ID_PREFIX}testimonial-sarah-lin`,
    author: 'Dr. Sarah Lin',
    role: 'VP of Technology & Product',
    company: 'OmniHealth Network',
    avatar:
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=256&h=256&q=80',
    content:
      'The Veyroo team delivered our HIPAA-compliant telehealth platform ahead of schedule with zero architectural deficiencies. Their mastery of WebRTC, data privacy, and clean architecture set a new standard for our organization.',
    rating: 5,
    isFeatured: true,
    isVerified: true,
    status: TestimonialStatus.APPROVED,
    order: 2,
    source: 'client_review',
    publishedAt: '2026-01-20T00:00:00.000Z',
  },
  {
    id: `${FALLBACK_ID_PREFIX}testimonial-marcus-brody`,
    author: 'Marcus Brody',
    role: 'Head of Logistics Engineering',
    company: 'FreightSync Global',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&h=256&q=80',
    content:
      'Veyroo’s engineering rigor is unmatched. They handled billions of telemetry events seamlessly and re-architected our dispatch console with zero downtime during peak seasonal shipping volumes.',
    rating: 5,
    isFeatured: true,
    isVerified: true,
    status: TestimonialStatus.APPROVED,
    order: 3,
    source: 'client_review',
    publishedAt: '2026-02-10T00:00:00.000Z',
  },
  {
    id: `${FALLBACK_ID_PREFIX}testimonial-amanda-thorne`,
    author: 'Amanda Thorne',
    role: 'Co-Founder & CEO',
    company: 'NovaDesk Software',
    avatar:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&h=256&q=80',
    content:
      'Working with Veyroo felt like having our own elite principal engineering team in-house from day one. They helped us scale NovaDesk to multi-million dollar ARR with a rock-solid multi-tenant architecture.',
    rating: 5,
    isFeatured: true,
    isVerified: true,
    status: TestimonialStatus.APPROVED,
    order: 4,
    source: 'client_review',
    publishedAt: '2026-02-25T00:00:00.000Z',
  },
];

export function filterFallbackTestimonials(
  filter: FilterTestimonialsDto = {},
): TestimonialEntity[] {
  let list = [...FALLBACK_TESTIMONIALS];

  if (filter.serviceId) {
    list = list.filter((item) => item.serviceId === filter.serviceId);
  }
  if (filter.search?.trim()) {
    const q = filter.search.trim().toLowerCase();
    list = list.filter(
      (item) =>
        item.author.toLowerCase().includes(q) ||
        (item.company?.toLowerCase().includes(q) ?? false) ||
        (item.role?.toLowerCase().includes(q) ?? false) ||
        item.content.toLowerCase().includes(q),
    );
  }

  return list.sort((a, b) => a.order - b.order);
}

export function getFallbackFeaturedTestimonials(): TestimonialEntity[] {
  return FALLBACK_TESTIMONIALS.filter((item) => item.isFeatured);
}
