import type { ServiceEntity } from './entities/service.entity';
import type { ServiceCategory } from './enums/service-category.enum';

const CATEGORY_VISUALS: Record<ServiceCategory, string> = {
  ai: '/visuals/ai-pipeline.jpg',
  cloud: '/visuals/platform-architecture.jpg',
  'web-app': '/projects/cadence/cadience-1.png',
  mobile: '/projects/restaurant/mobile-menu-restaurant.png',
  saas: '/projects/estatepilot/estatedashboard.png',
  'custom-software': '/projects/hr/hradmin.png',
  design: '/visuals/studio-horizon.jpg',
  consulting: '/visuals/studio-horizon.jpg',
  training: '/visuals/ai-pipeline.jpg',
  maintenance: '/visuals/platform-architecture.jpg',
};

const SLUG_VISUALS: Record<string, string> = {
  'enterprise-cloud-kubernetes-training': '/visuals/platform-architecture.jpg',
  'production-genai-llm-workshop': '/visuals/ai-pipeline.jpg',
  'distributed-systems-bootcamp': '/projects/datacollector/datacollector.png',
};

/**
 * Returns the local visual fallback path for a service category or slug.
 */
export function getServiceFallbackVisual(
  category?: ServiceCategory | string,
  slug?: string,
): string {
  if (slug && SLUG_VISUALS[slug]) {
    return SLUG_VISUALS[slug];
  }
  if (category && category in CATEGORY_VISUALS) {
    return CATEGORY_VISUALS[category as ServiceCategory];
  }
  return '/visuals/platform-architecture.jpg';
}

/**
 * Resolves the display cover image for a service, falling back to a local
 * architectural visual when no custom `coverImage` URL is set.
 */
export function getServiceCoverImage(
  service: Pick<ServiceEntity, 'coverImage' | 'category' | 'slug'>,
): string {
  return service.coverImage?.trim() || getServiceFallbackVisual(service.category, service.slug);
}
