import { withFallback } from '@/core/cache/fallback.utils';
import { useQuery } from '@tanstack/react-query';
import { getFallbackFeaturedCaseStudies } from '../../domain/case-studies.fallback';
import { caseStudiesApi } from '../../infrastructure/case-studies.api';
import { CaseStudyMapper } from '../../infrastructure/case-studies.mapper';
import type { CaseStudyEntity } from '../../domain/entities/case-study.entity';

export function useFeaturedCaseStudies() {
  const fallback = getFallbackFeaturedCaseStudies();

  return useQuery<CaseStudyEntity[]>({
    queryKey: ['case-studies', 'featured'],
    queryFn: async ({ signal }) =>
      withFallback(
        async () => {
          const response = await caseStudiesApi.getFeatured();
          return CaseStudyMapper.toEntityList(response);
        },
        fallback,
        signal,
      ),
    placeholderData: fallback,
    staleTime: 1000 * 60 * 5,
  });
}
