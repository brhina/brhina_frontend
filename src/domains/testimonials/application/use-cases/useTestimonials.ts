import { withFallback } from '@/core/cache/fallback.utils';
import { useQuery } from '@tanstack/react-query';
import { filterFallbackTestimonials } from '../../domain/testimonials.fallback';
import { testimonialsApi } from '../../infrastructure/testimonials.api';
import { TestimonialMapper } from '../../infrastructure/testimonials.mapper';
import type { FilterTestimonialsDto } from '../../infrastructure/testimonials.dto';
import type { TestimonialEntity } from '../../domain/entities/testimonial.entity';

export function useTestimonials(filter: FilterTestimonialsDto = {}) {
  const fallback = filterFallbackTestimonials(filter);

  return useQuery<TestimonialEntity[]>({
    queryKey: ['testimonials', 'public', filter],
    queryFn: async ({ signal }) =>
      withFallback(
        async () => {
          const response = await testimonialsApi.listPublic(filter);
          return TestimonialMapper.toEntityList(response);
        },
        fallback,
        signal,
      ),
    placeholderData: fallback,
    staleTime: 1000 * 60 * 3,
  });
}
