import { withFallback } from '@/core/cache/fallback.utils';
import { useQuery } from '@tanstack/react-query';
import { findFallbackCaseStudyBySlug } from '../../domain/case-studies.fallback';
import { caseStudiesApi } from '../../infrastructure/case-studies.api';
import { CaseStudyMapper } from '../../infrastructure/case-studies.mapper';
import type { CaseStudyEntity } from '../../domain/entities/case-study.entity';

export function useCaseStudy(slug?: string) {
  const fallback = findFallbackCaseStudyBySlug(slug);

  return useQuery<CaseStudyEntity | null>({
    queryKey: ['case-studies', 'detail', slug],
    queryFn: async ({ signal }) => {
      if (!slug) return null;
      return withFallback(
        async () => {
          const response = await caseStudiesApi.getBySlug(slug);
          return CaseStudyMapper.toEntity(response);
        },
        fallback ?? undefined,
        signal,
      );
    },
    ...(fallback !== undefined ? { placeholderData: fallback } : {}),
    enabled: Boolean(slug),
    staleTime: 1000 * 60 * 5,
  });
}
