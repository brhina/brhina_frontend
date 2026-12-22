import { withFallback } from '@/core/cache/fallback.utils';
import { useQuery } from '@tanstack/react-query';
import { getFallbackFeaturedTestimonials } from '../../domain/testimonials.fallback';
import { testimonialsApi } from '../../infrastructure/testimonials.api';
import { TestimonialMapper } from '../../infrastructure/testimonials.mapper';
import type { TestimonialEntity } from '../../domain/entities/testimonial.entity';

export function useFeaturedTestimonials() {
  const fallback = getFallbackFeaturedTestimonials();

  return useQuery<TestimonialEntity[]>({
    queryKey: ['testimonials', 'featured'],
    queryFn: async ({ signal }) =>
      withFallback(
        async () => {
          const response = await testimonialsApi.getFeatured();
          return TestimonialMapper.toEntityList(response);
        },
        fallback,
        signal,
      ),
    placeholderData: fallback,
    staleTime: 1000 * 60 * 5,
  });
}
