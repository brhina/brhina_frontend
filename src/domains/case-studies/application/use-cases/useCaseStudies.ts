import { withFallback } from '@/core/cache/fallback.utils';
import { useQuery } from '@tanstack/react-query';
import { filterFallbackCaseStudies } from '../../domain/case-studies.fallback';
import { caseStudiesApi } from '../../infrastructure/case-studies.api';
import { CaseStudyMapper } from '../../infrastructure/case-studies.mapper';
import type { FilterCaseStudiesDto } from '../../infrastructure/case-studies.dto';
import type { CaseStudyEntity } from '../../domain/entities/case-study.entity';

export interface UseCaseStudiesOptions extends FilterCaseStudiesDto {
  isAdminView?: boolean;
  useFallback?: boolean;
}

export interface UseCaseStudiesResult {
  items: CaseStudyEntity[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function useCaseStudies({
  isAdminView = false,
  useFallback = !isAdminView,
  ...filter
}: UseCaseStudiesOptions = {}) {
  const fallbackResult = useFallback ? filterFallbackCaseStudies(filter) : undefined;

  return useQuery<UseCaseStudiesResult>({
    queryKey: ['case-studies', isAdminView ? 'admin' : 'public', filter],
    queryFn: async ({ signal }) => {
      if (isAdminView) {
        const response = await caseStudiesApi.listAdmin(filter);
        return CaseStudyMapper.toPaginated(response);
      }
      const fetchPublic = async () => {
        const response = await caseStudiesApi.listPublic(filter);
        return CaseStudyMapper.toPaginated(response);
      };
      return useFallback
        ? withFallback(fetchPublic, fallbackResult, signal)
        : fetchPublic();
    },
    ...(fallbackResult !== undefined ? { placeholderData: fallbackResult } : {}),
    staleTime: 1000 * 60 * 3,
  });
}
