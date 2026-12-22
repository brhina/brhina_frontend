import { withFallback } from '@/core/cache/fallback.utils';
import { useQuery } from '@tanstack/react-query';
import { filterFallbackConsultations } from '../../domain/consultations.fallback';
import { consultationsApi } from '../../infrastructure/consultations.api';
import { ConsultationMapper } from '../../infrastructure/consultations.mapper';
import type { FilterConsultationsDto } from '../../infrastructure/consultations.dto';
import type { ConsultationEntity } from '../../domain/entities/consultation.entity';

export interface UseConsultationsOptions extends FilterConsultationsDto {
  isAdminView?: boolean;
  useFallback?: boolean;
  staleTime?: number;
  refetchOnWindowFocus?: boolean;
  refetchInterval?: number;
  refetchOnMount?: boolean | 'always';
  enabled?: boolean;
}

export interface UseConsultationsResult {
  items: ConsultationEntity[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function useConsultations(options: UseConsultationsOptions = {}) {
  const {
    isAdminView = false,
    useFallback = !isAdminView,
    staleTime,
    refetchOnWindowFocus,
    refetchInterval,
    refetchOnMount,
    enabled = true,
    ...filters
  } = options;
  const fallbackResult = useFallback ? filterFallbackConsultations(filters) : undefined;

  return useQuery<UseConsultationsResult>({
    queryKey: ['consultations', isAdminView ? 'admin' : 'public', filters],
    queryFn: async ({ signal }) => {
      if (isAdminView) {
        const response = await consultationsApi.listAdmin(filters);
        return ConsultationMapper.toPaginated(response);
      }
      const fetchPublic = async () => {
        const response = await consultationsApi.listPublic(filters);
        return ConsultationMapper.toPaginated(response);
      };
      return useFallback
        ? withFallback(fetchPublic, fallbackResult, signal)
        : fetchPublic();
    },
    ...(fallbackResult !== undefined ? { placeholderData: fallbackResult } : {}),
    enabled,
    staleTime: staleTime ?? 1000 * 60 * 2,
    ...(refetchOnWindowFocus !== undefined ? { refetchOnWindowFocus } : {}),
    ...(refetchInterval !== undefined ? { refetchInterval } : {}),
    ...(refetchOnMount !== undefined ? { refetchOnMount } : {}),
  });
}
